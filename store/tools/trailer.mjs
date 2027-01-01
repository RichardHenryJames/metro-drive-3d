// Captures the gameplay shots of the trailer (store/tools/trailer.json) from the real game,
// supersampled at 3840x2160 and downscaled to 1080p, with the game's own synthesised sound
// replayed offline in sync. Camera moves are the drag gestures a player can make.
//   node store/tools/trailer.mjs <dev-dist> <ffmpeg.exe> <workdir> [storyboard|render] [ids]
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fastForward, loadCity, openGame, setCamera, sharpen, startRun } from './capture.mjs';

const [dist, ffmpeg, work, mode = 'render', only = ''] = process.argv.slice(2);
const spec = JSON.parse(await readFile(process.env.TRAILER_SPEC ?? new URL('./trailer.json', import.meta.url), 'utf8'));
const FPS = spec.fps;
const storyboard = mode === 'storyboard';
const DEVICE = { width: 720, height: 405, scale: storyboard ? 1 : 16 / 3 };

const shots = spec.segments.filter((s) => s.type === 'game' && (!only || only.split(',').includes(s.id)));

const until = (shot) => (shot.reach ? `s.train.s >= ${shot.reach}` : `s.phase === 'running' && s.stopDistance < ${shot.arrive}`);

/** Records every sound call the game makes, tagged with the frame it happened in. */
const recordAudio = (page) =>
  page.evaluate(() => {
    const app = window.metroDrive;
    window.realAudio ??= app.audio;
    window.audioLog = [];
    window.frameIndex = 0;
    const names = ['update', 'chime', 'doors', 'warning', 'atpBrake', 'success', 'thunder', 'setHorn', 'hiss', 'click', 'start', 'resume', 'pause', 'setVolume'];
    app.audio = Object.fromEntries(names.map((name) => [name, (...args) => window.audioLog.push([window.frameIndex, name, args])]));
  });

/** One simulation frame with the shot's camera move and actions; draws only when asked. */
const frame = ([shot, fps, t, draw]) => {
  const app = window.metroDrive;
  const r = app.run;
  const x = Math.min(1, Math.max(0, t / shot.seconds));
  const k = (x + 0.5 - 0.5 * Math.cos(Math.PI * x)) / 2;
  const move = ([a, b]) => a + (b - a) * k;
  if (shot.yaw) app.cameras.yaw = window.baseYaw + move(shot.yaw);
  if (shot.pitch) app.cameras.pitch = move(shot.pitch);
  if (shot.window) {
    // Framing push-in: render a sub-window of the view natively, as [centre x, centre y, size].
    const [from, to] = shot.window;
    const [cx, cy, size] = [0, 1, 2].map((i) => move([from[i], to[i]]));
    const w = window.innerWidth * size;
    const h = window.innerHeight * size;
    const clamp = (v, max) => Math.max(0, Math.min(max, v));
    app.camera.setViewOffset(window.innerWidth, window.innerHeight, clamp(cx * window.innerWidth - w / 2, window.innerWidth - w), clamp(cy * window.innerHeight - h / 2, window.innerHeight - h), w, h);
  }
  for (const a of shot.actions ?? []) {
    if (Math.abs(t - a.at) > 0.5 / fps) continue;
    if (a.do === 'horn-on') app.audio.setHorn(true);
    if (a.do === 'horn-off') app.audio.setHorn(false);
    if (a.do === 'lightning') r.env.nextFlash = 0;
  }
  app.step(r, 1 / fps);
  r.world.stream(r.session.renderS, 4, app.cameras.mode === 'cab' ? 0 : 150);
  window.frameIndex++;
  if (!draw) return;
  if (r.composer && r.env.night > 0.4) r.composer.render();
  else app.renderer.render(r.scene, app.camera);
};

/** Replays the recorded calls through a fresh AudioEngine on an OfflineAudioContext. */
const renderAudio = async ([frames, fps]) => {
  const rate = 48000;
  const ctx = new OfflineAudioContext(2, Math.ceil((frames / fps) * rate), rate);
  const Original = window.AudioContext;
  window.AudioContext = function () {
    return ctx;
  };
  const engine = new window.realAudio.constructor();
  engine.start();
  window.AudioContext = Original;
  const byFrame = new Map();
  for (const [f, name, args] of window.audioLog) {
    if (['start', 'resume', 'pause', 'click'].includes(name)) continue;
    if (!byFrame.has(f)) byFrame.set(f, []);
    byFrame.get(f).push([name, args]);
  }
  const apply = (f) => byFrame.get(f)?.forEach(([name, args]) => engine[name](...args));
  apply(0);
  for (let f = 1; f < frames; f++) {
    if (byFrame.has(f)) void ctx.suspend(f / fps).then(() => (apply(f), ctx.resume()));
  }
  const buffer = await ctx.startRendering();
  const [left, right] = [buffer.getChannelData(0), buffer.getChannelData(1)];
  const pcm = new Int16Array(left.length * 2);
  for (let i = 0; i < left.length; i++) {
    pcm[2 * i] = Math.max(-1, Math.min(1, left[i])) * 32767;
    pcm[2 * i + 1] = Math.max(-1, Math.min(1, right[i])) * 32767;
  }
  const bytes = new Uint8Array(pcm.buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

function encoder(file) {
  const child = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-vf', 'scale=1920:1080:flags=lanczos:in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv444p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '10', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  return { child, done: once(child, 'close') };
}

async function capture(page, shot) {
  await startRun(page, {
    city: shot.city, lineId: shot.line, direction: 'forward', start: shot.start, length: 'full',
    time: shot.time, weather: shot.weather ?? 'clear', livery: 'line', autopilot: true,
  });
  await page.evaluate(() => {
    window.metroDrive.paused = true;
    window.metroDrive.renderer.setAnimationLoop(null);
    window.metroDrive.camera.clearViewOffset();
  });
  await fastForward(page, until(shot));
  await setCamera(page, { camera: shot.camera, aim: shot.aim, yaw: 0, pitch: shot.pitch?.[0] ?? 0 });
  await loadCity(page);
  await sharpen(page);
  await page.evaluate((hud) => {
    const app = window.metroDrive;
    window.baseYaw = app.cameras.yaw;
    app.hud.reset();
    app.hud.show(hud);
    app.paused = false;
  }, shot.hud ?? false);
  // Let the start-of-run toast finish fading before recording.
  await page.waitForTimeout(600);
  await recordAudio(page);

  const preroll = Math.round((shot.preroll ?? 1) * FPS);
  const total = Math.round(shot.seconds * FPS);
  for (let f = 0; f < preroll; f++) await page.evaluate(frame, [shot, FPS, (f - preroll) / FPS, false]);

  const keep = storyboard ? new Set([0, Math.floor(total / 2), total - 1]) : null;
  const out = storyboard ? null : encoder(join(work, `${shot.id}.mp4`));
  for (let k = 0; k < total; k++) {
    const draw = !keep || keep.has(k);
    await page.evaluate(frame, [shot, FPS, k / FPS, draw]);
    if (!draw) continue;
    const image = await page.screenshot({ type: 'jpeg', quality: 96, timeout: 120_000 });
    if (storyboard) await writeFile(join(work, `${shot.id}-${String(k).padStart(3, '0')}.jpg`), image);
    else if (!out.child.stdin.write(image)) await once(out.child.stdin, 'drain');
  }
  const state = await page.evaluate(() => {
    const s = window.metroDrive.run.session;
    return `${s.phase} stop=${s.stopDistance.toFixed(2)} kmh=${Math.round(s.train.v * 3.6)} door=${s.doorOpen.toFixed(2)}`;
  });
  if (storyboard) return state;
  out.child.stdin.end();
  const [code] = await out.done;
  if (code) throw new Error(`ffmpeg exited with ${code}`);
  const pcm = Buffer.from(await page.evaluate(renderAudio, [preroll + total, FPS]), 'base64');
  await writeFile(join(work, `${shot.id}.pcm`), pcm.subarray(preroll * (48000 / FPS) * 4));
  return state;
}

await mkdir(work, { recursive: true });
const errors = [];
const { browser, page } = await openGame(dist, DEVICE, { onError: (e) => errors.push(e) });
for (const shot of shots) {
  const started = Date.now();
  const state = await capture(page, shot);
  console.log(`${shot.id}: ${state} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
}
console.log(errors.length ? errors.slice(0, 10).join('\n') : 'no page errors');
await browser.close();
