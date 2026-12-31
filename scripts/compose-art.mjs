// Composes icons and banners from the Blender renders (art/) using Chrome, which shapes
// Kannada text correctly. Also writes Android launcher icons when android/ exists.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const root = new URL('../', import.meta.url);
const dataUrl = async (path) => `data:image/png;base64,${(await readFile(new URL(path, root))).toString('base64')}`;
const train = await dataUrl('art/icon_front.png');
const hero = await dataUrl('art/hero.png');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.setContent('<canvas></canvas>');
await page.evaluate(
  async ([train, hero]) => {
    const load = (src) => new Promise((ok) => Object.assign(new Image(), { onload() { ok(this); }, src }));
    window.images = { train: await load(train), hero: await load(hero) };
  },
  [train, hero],
);

async function draw(path, width, height, kind, type = 'image/png') {
  const url = await page.evaluate(
    async ([width, height, kind, type]) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const g = canvas.getContext('2d');
      g.imageSmoothingQuality = 'high';
      const { train, hero } = window.images;
      const s = Math.min(width, height);
      const background = () => {
        const grad = g.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#ffd23f');
        grad.addColorStop(1, '#e8590c');
        g.fillStyle = grad;
        g.fillRect(0, 0, width, height);
      };
      const centred = (img, size) => g.drawImage(img, (width - size) / 2, (height - size) / 2, size, size);
      if (kind === 'icon' || kind === 'round') {
        if (kind === 'round') {
          g.beginPath();
          g.arc(width / 2, height / 2, s / 2, 0, Math.PI * 2);
          g.clip();
        }
        background();
        g.fillStyle = 'rgba(0,0,0,0.18)';
        g.beginPath();
        g.ellipse(width / 2, height * 0.86, width * 0.32, height * 0.05, 0, 0, Math.PI * 2);
        g.fill();
        centred(train, s * 0.9);
      } else if (kind === 'foreground') {
        // Adaptive icons may crop to the central two thirds.
        centred(train, s * 0.64);
      } else {
        const scale = Math.max(width / hero.width, height / hero.height);
        g.drawImage(hero, (width - hero.width * scale) / 2, (height - hero.height * scale) * 0.55, hero.width * scale, hero.height * scale);
        const shade = g.createLinearGradient(0, 0, width * 0.7, height * 0.6);
        shade.addColorStop(0, 'rgba(6,10,22,0.85)');
        shade.addColorStop(1, 'rgba(6,10,22,0)');
        g.fillStyle = shade;
        g.fillRect(0, 0, width, height);
        const u = width / 1024;
        await document.fonts.ready;
        g.textBaseline = 'alphabetic';
        g.fillStyle = '#fff';
        g.font = `900 ${74 * u}px "Segoe UI Black", "Segoe UI", sans-serif`;
        g.fillText('METRO DRIVE 3D', 40 * u, 100 * u);
        g.fillStyle = '#ffd23f';
        g.font = `700 ${34 * u}px "Nirmala UI", "Segoe UI", sans-serif`;
        g.fillText('INDIAN METRO SIMULATOR', 42 * u, 148 * u);
        g.fillStyle = '#e2e8f0';
        g.font = `600 ${22 * u}px "Segoe UI", sans-serif`;
        g.fillText('3D train simulator on the real routes', 42 * u, 186 * u);
      }
      return canvas.toDataURL(type, 0.9);
    },
    [width, height, kind, type],
  );
  const file = new URL(path, root);
  await mkdir(new URL('./', file), { recursive: true });
  await writeFile(file, Buffer.from(url.split(',')[1], 'base64'));
  console.log(`${path} ${width}×${height}`);
}

await draw('public/icon.png', 512, 512, 'icon');
await draw('public/icon-192.png', 192, 192, 'icon');
await draw('public/og.jpg', 1200, 630, 'banner', 'image/jpeg');
await draw('art/play-icon.png', 512, 512, 'icon');
await draw('art/feature-graphic.png', 1024, 500, 'banner');

const res = 'android/app/src/main/res';
if (existsSync(new URL(res, root))) {
  for (const [density, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await draw(`${res}/mipmap-${density}/ic_launcher.png`, 48 * k, 48 * k, 'icon');
    await draw(`${res}/mipmap-${density}/ic_launcher_round.png`, 48 * k, 48 * k, 'round');
    await draw(`${res}/mipmap-${density}/ic_launcher_foreground.png`, 108 * k, 108 * k, 'foreground');
  }
}
await browser.close();
