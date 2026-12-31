// Overpass (OpenStreetMap, ODbL) downloads with an on-disk cache in data/raw/.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const RAW = new URL('../data/raw/', import.meta.url);
const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];

async function query(q) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const url = ENDPOINTS[attempt % ENDPOINTS.length];
    let status;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': 'metro-drive-3d/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: q }),
        signal: AbortSignal.timeout(320_000),
      });
      if (res.ok) return await res.json();
      status = res.status;
    } catch (e) {
      status = e.message;
    }
    console.warn(`  overpass ${status} at ${url}, retrying…`);
    await new Promise((r) => setTimeout(r, 15_000 * (attempt + 1)));
  }
  throw new Error('Overpass query failed');
}

export async function osm(name, q, force = false) {
  const file = new URL(`${name}.json`, RAW);
  if (!force && existsSync(file)) return JSON.parse(await readFile(file)).elements;
  console.log(`fetching ${name} from OpenStreetMap…`);
  const data = await query(q);
  await mkdir(RAW, { recursive: true });
  await writeFile(file, JSON.stringify(data));
  return data.elements;
}
