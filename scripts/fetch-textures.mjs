// Downloads CC0 surface textures from ambientCG into public/textures/.
import { mkdir, writeFile, copyFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TEXTURES = { concrete: 'Concrete034', asphalt: 'Asphalt025C', ground: 'Ground037', paving: 'PavingStones138' };
const out = fileURLToPath(new URL('../public/textures/', import.meta.url));
const cache = fileURLToPath(new URL('../.cache/textures/', import.meta.url));

await mkdir(out, { recursive: true });
for (const [name, id] of Object.entries(TEXTURES)) {
  if (existsSync(`${out}${name}_color.jpg`)) continue;
  const res = await fetch(`https://ambientcg.com/get?file=${id}_1K-JPG.zip`, { headers: { 'User-Agent': 'metro-drive-bengaluru/1.0' } });
  if (!res.ok) throw new Error(`${id}: ${res.status}`);
  const dir = `${cache}${id}/`;
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}t.zip`, Buffer.from(await res.arrayBuffer()));
  execFileSync('tar', ['-xf', `${dir}t.zip`, '-C', dir]);
  await copyFile(`${dir}${id}_1K-JPG_Color.jpg`, `${out}${name}_color.jpg`);
  await copyFile(`${dir}${id}_1K-JPG_NormalGL.jpg`, `${out}${name}_normal.jpg`);
  console.log(`${name}: ${id}`);
}
await rm(cache, { recursive: true, force: true });
