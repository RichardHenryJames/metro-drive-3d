// Store screenshots from the real game in headless Chromium (GPU). No server is started:
// every request is answered from a development build, which exposes window.metroDrive.
//   set NODE_ENV=development, then: npx vite build --mode development --outDir <dist>
//   node store/tools/capture.mjs <dist> [name-filter]
// Only in-game cameras, views and screens are used, so every shot is real gameplay.
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const DEVICES = {
  phone: { width: 720, height: 405, scale: 8 / 3 }, // 1920×1080, compact phone HUD
  'tablet-7in': { width: 1024, height: 576, scale: 1.875 }, // 1920×1080
  'tablet-10in': { width: 1280, height: 720, scale: 2 }, // 2560×1440
  feature: { width: 1024, height: 500, scale: 2 }, // 2048×1000, downscaled when composing
};

const run = (city, lineId, start, time, weather = 'clear', extra = {}) =>
  ({ city, lineId, direction: 'forward', start, length: 'full', time, weather, livery: 'line', autopilot: true, ...extra });

const arriving = (metres) => `s.phase === 'running' && s.stopDistance < ${metres}`;
const reached = (chainage) => `s.train.s >= ${chainage}`;
const boarding = "s.phase === 'boarding' && s.doorOpen > 0.95 && s.boardingProgress < 0.6";

export const SHOTS = [
  { device: 'phone', name: '01-cab-arriving-bengaluru', run: run('bengaluru', 'purple', 14, 'morning'), until: arriving(392), subtitle: true },
  { device: 'phone', name: '02-window-iskcon-temple', run: run('bengaluru', 'green', 9, 'morning'), until: reached(11100), camera: 'window', yaw: 0.05, pitch: -0.04 },
  { device: 'phone', name: '03-night-hitec-city-hyderabad', run: run('hyderabad', 'blue', 20, 'night'), until: reached(25660), camera: 'aerial', aim: 'cyber_towers', pitch: -0.42 },
  { device: 'phone', name: '04-monsoon-cab-mumbai', run: run('mumbai', 'line1', 4, 'noon', 'storm'), until: arriving(330) },
  { device: 'phone', name: '05-underground-kolkata', run: run('kolkata', 'green', 1, 'morning'), until: arriving(118) },
  { device: 'phone', name: '06-route-map-delhi', screen: 'map', city: 'delhi' },
  { device: 'phone', name: '07-lotus-temple-delhi', run: run('delhi', 'violet', 14, 'evening'), until: arriving(383), camera: 'aerial', aim: 'lotus_temple', yaw: 0.75, pitch: -0.05, subtitle: true },
  { device: 'phone', name: '08-platform-boarding-chennai', run: run('chennai', 'blue', 21, 'evening'), until: boarding, camera: 'platform' },

  { device: 'tablet-7in', name: '01-cab-delhi', run: run('delhi', 'yellow', 27, 'noon'), until: arriving(560) },
  { device: 'tablet-7in', name: '02-trackside-jaipur', run: run('jaipur', 'pink', 2, 'evening'), until: arriving(420), camera: 'trackside' },
  { device: 'tablet-7in', name: '03-night-chase-mumbai', run: run('mumbai', 'line1', 1, 'night'), until: arriving(500), camera: 'chase' },
  { device: 'tablet-7in', name: '04-stop-marker-pune', run: run('pune', 'purple', 2, 'morning'), until: arriving(6), settle: 1200 },
  { device: 'tablet-7in', name: '05-route-map-mumbai', screen: 'map', city: 'mumbai' },

  { device: 'tablet-10in', name: '01-aerial-iskcon-bengaluru', run: run('bengaluru', 'green', 10, 'noon'), until: reached(11180), camera: 'aerial', aim: 'iskcon_temple', pitch: -0.3 },
  { device: 'tablet-10in', name: '02-monsoon-chase-chennai', run: run('chennai', 'blue', 22, 'evening', 'storm'), until: arriving(600), camera: 'chase' },
  { device: 'tablet-10in', name: '03-window-evening-pune', run: run('pune', 'aqua', 4, 'evening'), until: arriving(392), camera: 'window', pitch: 0.05, subtitle: true },
  { device: 'tablet-10in', name: '04-cab-kochi', run: run('kochi', 'blue', 4, 'morning'), until: arriving(392), subtitle: true },
  { device: 'tablet-10in', name: '05-setup-cities', screen: 'setup', city: 'mumbai' },

  // Background for the feature graphic: a free camera, no HUD.
  { device: 'feature', name: 'background', run: run('bengaluru', 'green', 10, 'noon'), until: reached(11190), cine: { ahead: 19, side: 14, height: 4.5, lookAhead: -34, lookSide: -20, lookHeight: 12, fov: 52 } },
];

const ORIGIN = 'https://metro.invalid';

export async function openGame(dist, device, { onError = console.log } = {}) {
  const root = resolve(dist);
  const browser = await chromium.launch({
    channel: 'chromium',
    headless: true,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'],
  });
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: device.scale,
    hasTouch: true,
    isMobile: true,
  });
  // Nothing leaves the machine: only files from the build are served.
  await context.route('**/*', (route) => route.abort());
  await context.route(`${ORIGIN}/**`, (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const file = join(root, path === '/' ? 'index.html' : path);
    return file.startsWith(root + sep) && existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => onError(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && onError(`console: ${m.text()}`));
  await page.goto(`${ORIGIN}/`);
  await page.getByRole('button', { name: /Drive$/ }).waitFor({ timeout: 300_000 });
  return { browser, page };
}

export async function startRun(page, config) {
  await page.evaluate(async (config) => {
    const app = window.metroDrive;
    app.settings.quality = 'high';
    app.menu.config = { ...config };
    await app.startRun(config);
  }, config);
  await page.waitForFunction(() => !window.metroDrive.busy && window.metroDrive.menu.screen === 'none', null, { timeout: 300_000 });
}

export async function fastForward(page, until, limit = 1500) {
  const state = await page.evaluate(
    ([until, limit]) => {
      const app = window.metroDrive;
      const s = app.run.session;
      const done = new Function('s', `return ${until}`);
      for (let t = 0; t < limit && !done(s); t += 0.05) {
        s.update(0.05);
        s.events.length = 0;
      }
      return { reached: done(s), phase: s.phase, target: s.station.name, stop: Math.round(s.stopDistance), kmh: Math.round(s.train.v * 3.6) };
    },
    [until, limit],
  );
  if (!state.reached) throw new Error(`Condition not reached: ${until} ${JSON.stringify(state)}`);
  return state;
}

/** Builds every chunk and station around the train before a shot is taken. */
export async function loadCity(page) {
  await page.evaluate(async () => {
    const app = window.metroDrive;
    const next = () => new Promise((r) => requestAnimationFrame(r));
    for (let i = 0, calm = 0; i < 4000 && calm < 10; i++) {
      const left = app.run.world.stream(app.run.session.renderS, 8, app.cameras.mode === 'cab' ? 0 : 150);
      calm = left ? 0 : calm + 1;
      await next();
    }
  });
}

export async function sharpen(page) {
  await page.evaluate(() => {
    const app = window.metroDrive;
    app.slow = 0;
    app.pixelRatio = window.devicePixelRatio;
    app.renderer.setPixelRatio(app.pixelRatio);
    app.resize();
  });
}

export async function setCamera(page, { camera = 'cab', yaw = 0, pitch = 0, aim }) {
  await page.evaluate(
    ([camera, yaw, pitch, aim]) => {
      const app = window.metroDrive;
      const { run } = app;
      app.cameras.setMode(camera);
      run.train.setCabView(camera === 'cab');
      app.cameras.yaw = yaw;
      app.cameras.pitch = pitch;
      if (!aim) return;
      // Orbit to the side opposite the landmark so it sits behind the train.
      const mark = run.data.landmarks.find((l) => l.id === aim);
      const front = run.session.renderS;
      const at = run.track.position(front - run.track.trainLength / 2, 0, 0);
      const away = Math.atan2(at.x - mark.x, at.z - mark.z) + yaw;
      app.cameras.yaw = away - app.cameras.orbit;
    },
    [camera, yaw, pitch, aim ?? null],
  );
}

async function screenShot(page, shot) {
  await page.evaluate(
    ([screen, city]) => {
      const app = window.metroDrive;
      app.menu.config.city = city;
      app.menu.config.lineId = app.menu.city(city).lines[0].id;
      if (screen === 'map') app.menu.open('map');
      else app.menu.show('setup');
    },
    [shot.screen, shot.city],
  );
  await page.waitForTimeout(4000);
}

async function gameShot(page, shot) {
  await startRun(page, shot.run);
  await page.evaluate(() => (window.metroDrive.paused = true));
  console.log(shot.name, await fastForward(page, shot.until));
  await setCamera(page, shot);
  await loadCity(page);
  await sharpen(page);
  // Drop the start-of-run toast so only live HUD messages appear.
  await page.evaluate(() => {
    window.metroDrive.hud.reset();
    window.metroDrive.paused = false;
  });
  if (shot.subtitle) {
    await page.waitForFunction(() => document.querySelector('[data-el=subtitle]:not(.fade) div'), null, { timeout: 60_000 });
    await page.waitForTimeout(900);
  } else {
    await page.waitForTimeout(shot.settle ?? (shot.run.weather === 'clear' ? 2200 : 3500));
  }
  await page.evaluate(() => (window.metroDrive.paused = true));
  await sharpen(page);
  await page.waitForTimeout(600);
}

/** Renders one frame from a free camera placed relative to the train front. */
export async function cineShot(page, shot) {
  await startRun(page, shot.run);
  await page.evaluate(() => {
    window.metroDrive.paused = true;
    window.metroDrive.renderer.setAnimationLoop(null);
    document.querySelector('#ui').style.display = 'none';
  });
  await fastForward(page, shot.until);
  await loadCity(page);
  await sharpen(page);
  await page.evaluate(async (c) => {
    const app = window.metroDrive;
    const { run, camera } = app;
    const front = run.session.renderS;
    const v = run.session.train.v;
    const eye = run.track.position(front + c.ahead, c.side, c.height);
    const look = run.track.position(front + c.lookAhead, c.lookSide, c.lookHeight);
    const draw = (dt) => {
      run.train.setCabView(false);
      run.train.setPassengerView(false);
      run.train.place(run.track, front, 0);
      camera.position.set(eye.x, eye.y, eye.z);
      camera.lookAt(look.x, look.y, look.z);
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
      app.cameras.focus.set(look.x, look.y, look.z);
      app.cameras.publish(camera, run.train);
      run.train.sync();
      run.world.update(dt, () => true);
      run.env.update(dt, camera, app.cameras.focus);
      if (run.composer && run.env.night > 0.4) run.composer.render();
      else app.renderer.render(run.scene, camera);
    };
    for (let i = 0; i < 90; i++) {
      draw(1 / 30);
      await new Promise((r) => requestAnimationFrame(r));
    }
    draw(0);
    return v;
  }, shot.cine);
}

async function main() {
  const [dist, filter] = process.argv.slice(2);
  const graphics = fileURLToPath(new URL('../graphics/', import.meta.url));
  const shots = SHOTS.filter((s) => !filter || `${s.device}/${s.name}`.includes(filter));
  for (const [name, device] of Object.entries(DEVICES)) {
    const list = shots.filter((s) => s.device === name);
    if (!list.length) continue;
    const errors = [];
    const { browser, page } = await openGame(dist, device, { onError: (e) => errors.push(e) });
    await mkdir(join(graphics, name), { recursive: true });
    // Screens drawn over the menu first, while its background scene is still there.
    for (const shot of [...list.filter((s) => s.screen), ...list.filter((s) => !s.screen)]) {
      if (shot.screen) await screenShot(page, shot);
      else if (shot.cine) await cineShot(page, shot);
      else await gameShot(page, shot);
      await page.screenshot({ path: join(graphics, name, `${shot.name}.png`), timeout: 120_000 });
      console.log(`saved ${name}/${shot.name}`);
    }
    console.log(errors.length ? errors.slice(0, 10).join('\n') : `${name}: no page errors`);
    await browser.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
