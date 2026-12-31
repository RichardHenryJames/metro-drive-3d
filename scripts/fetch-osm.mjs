// Downloads the raw OpenStreetMap data used by build-data.mjs into data/raw/.
// Data © OpenStreetMap contributors, ODbL.
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const OUT = new URL('../data/raw/', import.meta.url);
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
export const BBOX = '12.70,77.30,13.30,77.90';

async function overpass(query) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const url = ENDPOINTS[attempt % ENDPOINTS.length];
    let status;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': 'metro-drive-bengaluru/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(200_000),
      });
      if (res.ok) return await res.json();
      status = res.status;
    } catch (e) {
      status = e.message;
    }
    console.warn(`  overpass ${status} at ${url}, retrying…`);
    await new Promise((r) => setTimeout(r, 10_000 * (attempt + 1)));
  }
  throw new Error('Overpass query failed');
}

export async function fetchRaw(name, query) {
  const file = new URL(`${name}.json`, OUT);
  if (existsSync(file) && !process.argv.includes('--force')) return;
  await mkdir(OUT, { recursive: true });
  console.log(`fetching ${name}…`);
  const data = await overpass(query);
  await writeFile(file, JSON.stringify(data));
  console.log(`  ${data.elements.length} elements`);
}

// Metro tracks, route relations and every station-like node in the city.
await fetchRaw(
  'metro',
  `[out:json][timeout:180];
  (
    relation["route"="subway"](${BBOX});
    way["railway"="subway"](${BBOX});
    way["railway"="construction"]["construction"="subway"](${BBOX});
    way["railway"="proposed"]["proposed"="subway"](${BBOX});
    node["station"="subway"](${BBOX});
    node["railway"~"^(station|stop|halt)$"]["subway"="yes"](${BBOX});
    node["railway"="construction"](${BBOX});
    node["railway"="proposed"](${BBOX});
    node["construction:railway"](${BBOX});
    way["railway"="platform"](${BBOX});
    way["public_transport"="platform"]["subway"="yes"](${BBOX});
  );
  out geom;`,
);
