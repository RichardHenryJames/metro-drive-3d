// Renders a ~45 s gameplay trailer: the simulation is stepped frame by frame in the real game,
// so every frame is actual gameplay, then encoded to H.264 with ffmpeg.
//   node store/tools/video.mjs <dist> <ffmpeg.exe> [out.mp4]
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEVICES, fastForward, loadCity, openGame, setCamera, sharpen, startRun } from './capture.mjs';

const FPS = 30;
const [dist, ffmpeg, out = fileURLToPath(new URL('../video/metro-drive-3d-trailer.mp4', import.meta.url))] = process.argv.slice(2);

const run = (city, lineId, start, time, weather = 'clear') => ({ city, lineId, direction: 'forward', start, length: 'full', time, weather, livery: 'line', autopilot: true });
const arriving = (metres) => `s.phase === 'running' && s.stopDistance < ${metres}`;

const TITLE = '<h1>METRO DRIVE <b>3D</b></h1><h2>INDIAN METRO TRAIN SIMULATOR</h2>';
const END = `${TITLE}<p>19 cities · 57 lines · about 1,250 km</p><p>Drive, stop precisely, open the right doors · Works offline</p>
<small>Fan-made, not affiliated with any metro operator. Map data © OpenStreetMap contributors.</small>`;

const CINE = { from: { ahead: 30, side: 24, height: 7 }, to: { ahead: 19, side: 14, height: 4.5 }, look: { ahead: -34, side: -20, height: 12 }, fov: 52 };

const CLIPS = [
  { seconds: 3.5, run: run('bengaluru', 'green', 10, 'noon'), until: 's.train.s >= 11170', cine: CINE, title: TITLE },
  { seconds: 7, run: run('bengaluru', 'purple', 14, 'morning'), until: arriving(420), caption: 'Driver’s cab · Bengaluru' },
  { seconds: 5, run: run('bengaluru', 'green', 9, 'morning'), until: 's.train.s >= 11020', camera: 'window', yaw: 0.05, pitch: -0.04, caption: 'Window seat · ISKCON Temple' },
  { seconds: 5, run: run('mumbai', 'line1', 4, 'noon', 'storm'), until: arriving(360), caption: 'Monsoon · Mumbai' },
  { seconds: 5, run: run('mumbai', 'line1', 1, 'night'), until: arriving(520), camera: 'chase', caption: 'Night run · Mumbai' },
  { seconds: 6, run: run('kolkata', 'green', 1, 'morning'), until: arriving(150), caption: 'Underground · Kolkata' },
  { seconds: 7, run: run('chennai', 'blue', 21, 'evening'), until: arriving(4), camera: 'platform', caption: 'Open the right doors · Chennai' },
  { seconds: 5, run: run('delhi', 'violet', 14, 'evening'), until: arriving(383), camera: 'aerial', aim: 'lotus_temple', yaw: 0.75, pitch: -0.05, caption: 'Lotus Temple · Delhi' },
  { seconds: 4, run: run('bengaluru', 'green', 10, 'evening'), until: 's.train.s >= 11170', cine: CINE, title: END, shade: 0.55 },
];

const STYLE = `
  #trailer { position: fixed; inset: 0; z-index: 10; pointer-events: none; font-family: 'Segoe UI', sans-serif; color: #fff; text-align: center; }
  #trailer .shade, #trailer .black { position: absolute; inset: 0; background: #000; }
  #trailer .title { position: absolute; left: 0; right: 0; top: 7%; text-shadow: 0 3px 14px rgba(0,10,35,.85); }
  #trailer h1 { font: 900 44px 'Segoe UI Black', 'Segoe UI', sans-serif; letter-spacing: .02em; }
  #trailer h1 b { color: #ffd23f; font-weight: 900; }
  #trailer h2 { font-size: 15px; letter-spacing: .42em; color: #ffe07a; margin-top: 2px; }
  #trailer.end .title { top: 24%; }
  #trailer p { font-size: 17px; font-weight: 600; margin-top: 14px; }
  #trailer small { display: block; font-size: 10.5px; color: #cbd5e1; margin-top: 30px; }
  #trailer .caption { position: absolute; left: 12px; top: 14px; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 700; background: rgba(8,12,24,.72); border-left: 4px solid #ffd23f; }
`;

/** Advances the game by one frame and draws it. */
const frame = ([dt, cine, progress, fade]) => {
  const app = window.metroDrive;
  const { run: r, camera } = app;
  if (cine) {
    const s = r.session;
    s.update(dt);
    s.events.length = 0;
    const base = (window.trailerBase ??= s.renderS);
    const lerp = (k) => cine.from[k] + (cine.to[k] - cine.from[k]) * progress;
    const eye = r.track.position(base + lerp('ahead'), lerp('side'), lerp('height'));
    const look = r.track.position(base + cine.look.ahead, cine.look.side, cine.look.height);
    r.train.place(r.track, s.renderS, 0);
    camera.position.set(eye.x, eye.y, eye.z);
    camera.lookAt(look.x, look.y, look.z);
    camera.fov = cine.fov;
    camera.updateProjectionMatrix();
    app.cameras.focus.set(look.x, look.y, look.z);
    app.cameras.publish(camera, r.train);
    r.train.sync();
    r.world.stream(s.renderS, 4, 150);
    r.world.update(dt, () => true);
    r.env.update(dt, camera, app.cameras.focus);
  } else {
    app.step(r, dt);
    r.world.stream(r.session.renderS, 4, app.cameras.mode === 'cab' ? 0 : 150);
  }
  if (r.composer && r.env.night > 0.4) r.composer.render();
  else app.renderer.render(r.scene, camera);
  document.querySelector('#trailer .black').style.opacity = fade;
};

async function main() {
  await mkdir(dirname(out), { recursive: true });
  const { browser, page } = await openGame(dist, DEVICES.phone);
  await page.addStyleTag({ content: STYLE });
  const encoder = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(encoder, 'close');

  for (const [index, clip] of CLIPS.entries()) {
    await page.evaluate(() => {
      document.querySelector('#trailer')?.remove();
      window.trailerBase = undefined;
    });
    await startRun(page, clip.run);
    await page.evaluate(() => {
      window.metroDrive.paused = true;
      window.metroDrive.renderer.setAnimationLoop(null);
    });
    await fastForward(page, clip.until);
    if (!clip.cine) await setCamera(page, clip);
    await loadCity(page);
    await sharpen(page);
    await page.evaluate((c) => {
      const app = window.metroDrive;
      app.hud.reset();
      app.hud.show(!c.cine);
      app.paused = false;
      const el = document.createElement('div');
      el.id = 'trailer';
      el.className = c.shade ? 'end' : '';
      el.innerHTML = `${c.shade ? `<div class="shade" style="opacity:${c.shade}"></div>` : ''}
        ${c.title ? `<div class="title">${c.title}</div>` : ''}${c.caption ? `<div class="caption">${c.caption}</div>` : ''}<div class="black"></div>`;
      document.body.appendChild(el);
    }, clip);

    const total = Math.round(clip.seconds * FPS);
    for (let k = 0; k < total; k++) {
      const fade = Math.max(0, 1 - Math.min(k, total - 1 - k) / 7);
      await page.evaluate(frame, [1 / FPS, clip.cine ?? null, k / Math.max(1, total - 1), fade]);
      const image = await page.screenshot({ type: 'jpeg', quality: 93 });
      if (!encoder.stdin.write(image)) await once(encoder.stdin, 'drain');
    }
    console.log(`clip ${index + 1}/${CLIPS.length} (${clip.seconds} s)`);
  }

  encoder.stdin.end();
  const [code] = await done;
  await browser.close();
  if (code) throw new Error(`ffmpeg exited with ${code}`);
  console.log(`saved ${out}`);
}

await main();
