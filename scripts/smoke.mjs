// Browser smoke test: loads the game in installed Chrome with software WebGL, drives a
// few stops and saves screenshots. Start `npm run dev` first.
//   node scripts/smoke.mjs [outputDir] [url]        (env: CITY, LINE, MOBILE=1)
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const out = process.argv[2] ?? 'renders/smoke';
const url = process.argv[3] ?? 'http://localhost:5173/';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
const mobile = process.env.MOBILE === '1';
const page = await browser.newPage(
  mobile ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 } },
);
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|software WebGL/i.test(m.text())) errors.push(`${m.type()}: ${m.text()}`);
});

const shot = async (name) => {
  await page.screenshot({ path: `${out}/${name}.png`, timeout: 120_000 });
  console.log(`shot ${name}`);
};
const settle = (ms = 4000) => page.waitForTimeout(ms);
/** Advance the simulation without rendering every step. */
const fastForward = (seconds, until) =>
  page.evaluate(
    ([seconds, until]) => {
      const run = window.metroDrive.run;
      const session = run.session;
      for (let t = 0; t < seconds; t += 0.1) {
        session.update(0.1);
        session.events.length = 0;
        if (until && new Function('s', `return ${until}`)(session)) break;
      }
      return { phase: session.phase, target: session.target, distance: session.stopDistance, speed: session.train.v * 3.6 };
    },
    [seconds, until],
  );

const started = Date.now();
await page.goto(url);
await page.getByRole('button', { name: /Drive$/ }).waitFor({ timeout: 240_000 });
console.log(`menu ready after ${((Date.now() - started) / 1000).toFixed(0)} s`);
await settle();
await shot('01-menu');
await page.getByRole('button', { name: /Drive$/ }).click();
await settle(1000);
if (process.env.CITY) await page.locator(`[data-city="${process.env.CITY}"]`).click();
if (process.env.LINE) await page.locator(`[data-line="${process.env.LINE}"]`).click();
await shot('02-setup');
await page.getByRole('button', { name: /Start driving/ }).click();
await page.locator('.hud:not(.hidden)').waitFor({ timeout: 240_000 });
await settle(8000);
await shot('03-cab-start');

// Autopilot from here so the run is repeatable.
await page.keyboard.press('KeyT');
console.log(await fastForward(90, "s.phase === 'running' && s.train.v > 18"));
await settle(6000);
await shot('04-cab-running');
await page.keyboard.press('KeyV');
await settle(8000);
await shot('05-window');
await page.keyboard.press('KeyV');
await settle(8000);
await shot('06-chase');
console.log(await fastForward(200, "s.phase === 'running' && s.stopDistance < 140"));
await page.keyboard.press('KeyV');
await settle(8000);
await shot('07-trackside');
console.log(await fastForward(200, "s.phase === 'boarding' && s.doorOpen > 0.9"));
await page.keyboard.press('KeyV');
await settle(8000);
await shot('08-platform');
await page.keyboard.press('KeyV');
await settle(8000);
await shot('09-aerial');
await page.keyboard.press('KeyV');
await settle(8000);
await shot('10-cab-station');

console.log(errors.length ? errors.slice(0, 20).join('\n') : 'no console errors');
await browser.close();
