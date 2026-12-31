// Queries Overture Maps GeoParquet (© OpenStreetMap contributors, Google Open Buildings,
// Microsoft; ODbL) through DuckDB, reading only the files and row groups that overlap.
import { DuckDBInstance } from '@duckdb/node-api';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

export const RELEASE = '2026-12-16.0';
const STAC = `https://stac.overturemaps.org/${RELEASE}`;
const RAW = new URL('../data/raw/', import.meta.url);

async function json(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(60_000) }).catch(() => null);
    if (res?.ok) return res.json();
    if (attempt > 4) throw new Error(`fetch failed: ${url}`);
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
}

/** File list with bounding boxes for one Overture type, cached on disk. */
export async function fileIndex(theme, type) {
  const cache = new URL(`overture-${RELEASE}-${type}.json`, RAW);
  if (existsSync(cache)) return JSON.parse(await readFile(cache));
  const collection = await json(`${STAC}/${theme}/${type}/collection.json`);
  const hrefs = collection.links.filter((l) => l.rel === 'item').map((l) => l.href);
  const files = [];
  for (let i = 0; i < hrefs.length; i += 24) {
    const items = await Promise.all(hrefs.slice(i, i + 24).map((h) => json(h.startsWith('http') ? h : `${STAC}/${theme}/${type}/${h}`)));
    for (const item of items) files.push({ bbox: item.bbox, url: item.assets.aws.href });
  }
  await mkdir(RAW, { recursive: true });
  await writeFile(cache, JSON.stringify(files));
  return files;
}

let connection;
async function connect() {
  if (connection) return connection;
  const db = await DuckDBInstance.create(':memory:');
  connection = await db.connect();
  for (const sql of ['INSTALL httpfs', 'LOAD httpfs', 'INSTALL spatial', 'LOAD spatial', 'SET enable_object_cache=true', 'SET http_retries=6', 'SET http_timeout=120', 'SET threads=16']) {
    await connection.run(sql);
  }
  return connection;
}

const overlaps = ([w, s, e, n], box) => w < box.e && e > box.w && s < box.n && n > box.s;

/**
 * Run `select` once per box (UNION ALL, so row groups are pruned per box).
 * `select` receives the source expression and the bbox predicate.
 */
export async function overture(theme, type, boxes, select) {
  const con = await connect();
  const files = await fileIndex(theme, type);
  const parts = [];
  for (const box of boxes) {
    const urls = files.filter((f) => overlaps(f.bbox, box)).map((f) => `'${f.url}'`);
    if (!urls.length) continue;
    const where = `bbox.xmin < ${box.e} AND bbox.xmax > ${box.w} AND bbox.ymin < ${box.n} AND bbox.ymax > ${box.s}`;
    parts.push(select(`read_parquet([${urls.join(',')}])`, where));
  }
  if (!parts.length) return [];
  const reader = await con.runAndReadAll(parts.join('\nUNION ALL\n'));
  return reader.getRowObjectsJson();
}
