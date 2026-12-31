// Turns raw OpenStreetMap + SRTM data into the compact line files in public/data/.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fetchRaw, BBOX } from './fetch-osm.mjs';
import { project, unproject, dist, cumulative, projectOnto, resample, smooth, simplify, orientedBox } from './geo.mjs';

const RAW = new URL('../data/raw/', import.meta.url);
const OUT = new URL('../public/data/', import.meta.url);
const STEP = 4;
const ELEVATED_HEIGHT = 12.5;
const DEPTH = 15;
const MAX_GRADE = 0.038;

const LINES = [
  { id: 'yellow', name: 'Yellow Line', kn: 'ಹಳದಿ ಮಾರ್ಗ', color: '#f2b900', status: 'open', relation: 19421944, doubleDecker: ['Ragigudda', 'Central Silk Board'] },
  { id: 'purple', name: 'Purple Line', kn: 'ನೇರಳೆ ಮಾರ್ಗ', color: '#8b2d8f', status: 'open', relation: 1798771 },
  { id: 'green', name: 'Green Line', kn: 'ಹಸಿರು ಮಾರ್ಗ', color: '#1e9e4a', status: 'open', relation: 7842287 },
  { id: 'pink', name: 'Pink Line', kn: 'ಗುಲಾಬಿ ಮಾರ್ಗ', color: '#e0358b', status: 'partial', names: [/Pink Line \(Nagawara - Kalena/], startNear: [12.8712, 77.5936], openUntil: 'S.G. Palya' },
  { id: 'blue', name: 'Blue Line', kn: 'ನೀಲಿ ಮಾರ್ಗ', color: '#1b78d0', status: 'construction', names: [/Phase 2A/, /Phase 2B/], startNear: [12.9166, 77.6206] },
];
const EXCLUDE_STATIONS = /Proposed|^Benniganahalli$|^Krishnarajapura$|^Channasandra$/;

const seeded = (n) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const cleanName = (s) =>
  s.replace(/\s*\((u\/c|proposed|\w+ line)\)/gi, '').replace(/\s*Metro Station/gi, '').replace(/\s+/g, ' ').trim();
const dm = (v) => Math.round(v * 10);
const cm = (v) => Math.round(v * 100);

const metro = JSON.parse(await readFile(new URL('metro.json', RAW))).elements;
const nodeById = new Map(metro.filter((e) => e.type === 'node').map((e) => [e.id, e]));
const wayById = new Map(metro.filter((e) => e.type === 'way').map((e) => [e.id, e]));

const isTunnel = (t = {}) => (t.tunnel && t.tunnel !== 'no') || Number(t.layer) < 0;
const wayPoints = (w) => w.geometry.map((g, i) => ({ p: project(g.lat, g.lon), node: w.nodes?.[i], tunnel: isTunnel(w.tags) }));

/** Join relation member ways into one ordered polyline. */
function chainRelation(rel) {
  const ways = rel.members.filter((m) => m.type === 'way' && !/platform/.test(m.role)).map((m) => wayById.get(m.ref)).filter(Boolean);
  let line = [];
  ways.forEach((w, i) => {
    let pts = wayPoints(w);
    if (i === 0) {
      const next = ways[1] && wayPoints(ways[1]);
      if (next) {
        const ends = [next[0].p, next[next.length - 1].p];
        const d = (p) => Math.min(dist(p, ends[0]), dist(p, ends[1]));
        if (d(pts[0].p) < d(pts[pts.length - 1].p)) pts.reverse();
      }
    } else {
      const tail = line[line.length - 1].p;
      if (dist(tail, pts[pts.length - 1].p) < dist(tail, pts[0].p)) pts.reverse();
      if (dist(tail, pts[0].p) < 1) pts = pts.slice(1);
    }
    line = line.concat(pts);
  });
  return line;
}

/** Longest shortest path through the ways whose name matches (ignores short spurs and crossovers). */
function longestPath(re) {
  const ways = [...wayById.values()].filter((w) => re.test(w.tags?.name || '') && ['subway', 'construction'].includes(w.tags.railway));
  const adj = new Map();
  const info = new Map();
  for (const w of ways) {
    const pts = wayPoints(w);
    pts.forEach((pt) => info.set(pt.node, pt));
    for (let i = 1; i < pts.length; i++) {
      const len = dist(pts[i - 1].p, pts[i].p);
      for (const [a, b] of [[pts[i - 1].node, pts[i].node], [pts[i].node, pts[i - 1].node]]) {
        if (!adj.has(a)) adj.set(a, []);
        adj.get(a).push([b, len, pts[i].tunnel]);
      }
    }
  }
  const dijkstra = (start) => {
    const d = new Map([[start, 0]]);
    const prev = new Map();
    const queue = [[0, start]];
    while (queue.length) {
      queue.sort((a, b) => b[0] - a[0]);
      const [du, u] = queue.pop();
      if (du > d.get(u)) continue;
      for (const [v, len] of adj.get(u)) {
        if (du + len < (d.get(v) ?? Infinity)) {
          d.set(v, du + len);
          prev.set(v, u);
          queue.push([du + len, v]);
        }
      }
    }
    let far = start;
    for (const [n, v] of d) if (v > d.get(far)) far = n;
    return { d, prev, far };
  };
  const seen = new Set();
  let best = [];
  let bestLen = 0;
  for (const n of adj.keys()) {
    if (seen.has(n)) continue;
    const first = dijkstra(n);
    for (const k of first.d.keys()) seen.add(k);
    const second = dijkstra(first.far);
    if (second.d.get(second.far) > bestLen) {
      bestLen = second.d.get(second.far);
      best = [];
      for (let c = second.far; c !== undefined; c = second.prev.get(c)) best.push(info.get(c));
    }
  }
  return best;
}

function chainNamed(def) {
  const parts = def.names.map(longestPath);
  const start = project(...def.startNear);
  let line = parts[0];
  if (dist(line[line.length - 1].p, start) < dist(line[0].p, start)) line.reverse();
  for (const part of parts.slice(1)) {
    const tail = line[line.length - 1].p;
    if (dist(tail, part[part.length - 1].p) < dist(tail, part[0].p)) part.reverse();
    line = line.concat(part);
  }
  return line;
}

function stationCandidates(def, pts, cum) {
  if (def.relation) {
    const rel = metro.find((e) => e.type === 'relation' && e.id === def.relation);
    return rel.members
      .filter((m) => m.type === 'node' && /^stop/.test(m.role))
      .map((m) => ({ tags: nodeById.get(m.ref)?.tags, p: project(m.lat, m.lon) }))
      .filter((s) => s.tags?.name);
  }
  return [...nodeById.values()]
    .filter((n) => {
      const t = n.tags || {};
      return t.name && (t.station === 'subway' || /\(u\/c\)/.test(t.name) || (t.public_transport === 'stop_position' && t.subway === 'yes'));
    })
    .map((n) => ({ tags: n.tags, p: project(n.lat, n.lon) }))
    .filter((s) => !EXCLUDE_STATIONS.test(s.tags.name) && projectOnto(pts, cum, s.p).d < 90)
    .sort((a, b) => /\(u\/c\)/.test(a.tags.name) - /\(u\/c\)/.test(b.tags.name));
}

function buildStations(def, pts, cum) {
  const found = [];
  for (const c of stationCandidates(def, pts, cum)) {
    const name = cleanName(c.tags['name:en'] || c.tags.name);
    const s = projectOnto(pts, cum, c.p).s;
    const dup = found.find((f) => f.name === name || Math.abs(f.s - s) < 250);
    if (dup) {
      if (!dup.kn) dup.kn = c.tags['name:kn'];
      if (!dup.hi) dup.hi = c.tags['name:hi'];
      continue;
    }
    found.push({ name, kn: c.tags['name:kn'], hi: c.tags['name:hi'], s });
  }
  return found.sort((a, b) => a.s - b.s);
}

// Platform side from the mapped platforms: an island platform sits between the two tracks
// (to the right of this track), side platforms sit to the left.
function platformSide(st, pts, cum) {
  const platforms = metro.filter((e) => e.type === 'way' && (e.tags?.railway === 'platform' || e.tags?.public_transport === 'platform'));
  let left = 0;
  let right = 0;
  for (const w of platforms) {
    const c = w.geometry.reduce((a, g) => [a[0] + g.lon / w.geometry.length, a[1] + g.lat / w.geometry.length], [0, 0]);
    const pr = projectOnto(pts, cum, project(c[1], c[0]));
    if (Math.abs(pr.s - st.s) > 110 || pr.d > 14) continue;
    if (pr.lat > 1) right++;
    else if (pr.lat < -1) left++;
  }
  return right > 0 && left === 0 ? 'R' : 'L';
}

async function elevations(id, points) {
  const file = new URL(`elev-${id}.json`, RAW);
  const locations = points.map((p) => unproject(p).map((v) => v.toFixed(6)).join(','));
  if (existsSync(file)) {
    const cached = JSON.parse(await readFile(file));
    if (cached.key === locations.join('|')) return cached.values;
  }
  const values = [];
  for (let i = 0; i < locations.length; i += 100) {
    const url = `https://api.opentopodata.org/v1/srtm30m?locations=${locations.slice(i, i + 100).join('|')}`;
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(url);
      if (res.ok) {
        values.push(...(await res.json()).results.map((r) => r.elevation ?? 900));
        break;
      }
      if (attempt > 4) throw new Error(`elevation ${res.status}`);
      await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
    }
    await new Promise((r) => setTimeout(r, 1100));
  }
  await writeFile(file, JSON.stringify({ key: locations.join('|'), values }));
  return values;
}

/**
 * Rail heights near the target that respect MAX_GRADE with flat platforms. Each platform
 * collapses to one node; the result is the mean of the upper and lower grade envelopes.
 */
function solveProfile(target, platforms) {
  const g = MAX_GRADE * STEP;
  const node = new Array(target.length);
  const values = [];
  for (let i = 0; i < target.length; i++) {
    const p = platforms.find(([a, b]) => i >= a && i <= b);
    if (p && i > p[0]) {
      node[i] = node[i - 1];
    } else {
      node[i] = values.length;
      values.push(p ? p[2] : target[i]);
    }
  }
  const upper = values.slice();
  const lower = values.slice();
  for (let i = 1; i < values.length; i++) {
    upper[i] = Math.max(upper[i], upper[i - 1] - g);
    lower[i] = Math.min(lower[i], lower[i - 1] + g);
  }
  for (let i = values.length - 2; i >= 0; i--) {
    upper[i] = Math.max(upper[i], upper[i + 1] - g);
    lower[i] = Math.min(lower[i], lower[i + 1] + g);
  }
  let r = node.map((k) => (upper[k] + lower[k]) / 2);
  // Round off the vertical curves; a three-point mean cannot exceed the grade limit.
  const fixed = node.map((k, i) => node[i - 1] === k || node[i + 1] === k);
  for (let pass = 0; pass < 60; pass++) {
    r = r.map((v, i) => (fixed[i] || i === 0 || i === r.length - 1 ? v : (r[i - 1] + v + r[i + 1]) / 3));
  }
  return r;
}

async function buildProfile(def, pts, cum, tunnel, stations) {
  const every = 25; // samples, i.e. 100 m
  const idx = [];
  for (let i = 0; i < pts.length; i += every) idx.push(i);
  if (idx[idx.length - 1] !== pts.length - 1) idx.push(pts.length - 1);
  const elev = await elevations(def.id, idx.map((i) => pts[i]));
  const ground = new Array(pts.length);
  for (let k = 1; k < idx.length; k++) {
    for (let i = idx[k - 1]; i <= idx[k]; i++) {
      const t = (i - idx[k - 1]) / (idx[k] - idx[k - 1] || 1);
      ground[i] = elev[k - 1] + (elev[k] - elev[k - 1]) * t;
    }
  }
  // SRTM sees buildings as terrain, so smooth heavily (~±300 m).
  const smoothGround = smooth(ground, 75, 3).map((v) => v - 900);

  let dd = null;
  if (def.doubleDecker) {
    const [a, b] = def.doubleDecker.map((n) => stations.find((s) => s.name.includes(n))?.s);
    if (a != null && b != null) dd = [a - 60, b + 60];
  }
  const target = pts.map((_, i) => {
    const s = cum[i];
    if (tunnel[i]) return smoothGround[i] - DEPTH;
    return smoothGround[i] + (dd && s > dd[0] && s < dd[1] ? 16.5 : ELEVATED_HEIGHT);
  });
  const platforms = stations.map((st) => {
    const c = Math.round(st.s / STEP);
    return [Math.max(0, c - 22), Math.min(pts.length - 1, c + 22), target[Math.min(pts.length - 1, c)]];
  });
  return { ground: smoothGround, rail: solveProfile(target, platforms) };
}

async function contextFor(def, pts) {
  const sparse = pts.filter((_, i) => i % 50 === 0 || i === pts.length - 1);
  const elements = new Map();
  for (let c = 0, k = 0; c < sparse.length - 1; c += 30, k++) {
    const coords = sparse.slice(c, c + 31).map((p) => unproject(p).map((v) => v.toFixed(5)).join(',')).join(',');
    const name = `ctx-${def.id}-${k}`;
    await fetchRaw(
      name,
      `[out:json][timeout:180][maxsize:536870912];
      (
        way["building"](around:130,${coords});
        way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)(_link)?$"](around:90,${coords});
        way["natural"="water"](around:250,${coords});
        relation["natural"="water"](around:250,${coords});
        way["leisure"~"^(park|garden|pitch|playground)$"](around:200,${coords});
        way["landuse"~"^(grass|recreation_ground|forest|cemetery)$"](around:150,${coords});
      );
      out tags geom qt;`,
    );
    for (const e of JSON.parse(await readFile(new URL(`${name}.json`, RAW))).elements) elements.set(`${e.type}${e.id}`, e);
  }
  return [...elements.values()];
}

const ROAD_CLASS = { motorway: 1, trunk: 1, primary: 2, secondary: 3, tertiary: 4, residential: 5, unclassified: 5 };
const ROAD_WIDTH = [0, 13, 12, 10, 8, 6];

function buildContext(elements, pts, cum, stations) {
  const buildings = [];
  const roads = [];
  const water = [];
  const parks = [];
  const flat = (ring) => ring.flatMap(([x, z]) => [dm(x), dm(z)]);
  for (const e of elements) {
    const t = e.tags || {};
    if (t.building && e.geometry) {
      if (t.building === 'train_station' || t.public_transport || /metro/i.test(t.name || '')) continue;
      const ring = e.geometry.map((g) => project(g.lat, g.lon));
      const box = orientedBox(ring);
      if (!box || box.w * box.d < 30 || box.w > 160 || box.d > 160) continue;
      const pr = projectOnto(pts, cum, [box.cx, box.cz]);
      const reach = Math.hypot(box.w, box.d) / 2;
      if (pr.d < 8 + reach * 0.6) continue;
      if (pr.d < 22 + reach && stations.some((s) => Math.abs(s.s - pr.s) < 80)) continue;
      const commercial = /commercial|office|retail|industrial|hotel|mall|hospital|university|college/.test(t.building + (t.amenity || '') + (t.shop || ''));
      const type = /industrial|warehouse|shed|roof/.test(t.building) ? 2 : commercial ? 1 : 0;
      const r = seeded(e.id);
      let h = parseFloat(t.height);
      if (!(h > 2)) h = parseFloat(t['building:levels']) * 3.1 + 0.8;
      if (!(h > 2)) h = type === 1 ? 10 + r * 18 : type === 2 ? 5 + r * 4 : 6 + r * r * 14;
      buildings.push({ d: pr.d, v: [dm(box.cx), dm(box.cz), dm(box.w), dm(box.d), Math.round((box.angle * 180) / Math.PI), dm(Math.min(h, 120)), type] });
    } else if (t.highway && e.geometry) {
      const cls = ROAD_CLASS[t.highway.replace('_link', '')];
      const line = simplify(e.geometry.map((g) => project(g.lat, g.lon)), 1.5);
      const lanes = parseInt(t.lanes, 10);
      const width = lanes > 0 ? lanes * 3.3 : ROAD_WIDTH[cls] * (t.highway.endsWith('_link') || t.oneway === 'yes' ? 0.7 : 1);
      const level = t.bridge && t.bridge !== 'no' ? Math.max(1, parseInt(t.layer || '1', 10)) : 0;
      if (t.tunnel && t.tunnel !== 'no') continue;
      roads.push({ c: cls, l: level, w: dm(width), p: flat(line), o: t.oneway === 'yes' ? 1 : 0 });
    } else if (t.natural === 'water' || t.leisure || t.landuse) {
      const rings = e.type === 'relation' ? (e.members || []).filter((m) => m.role === 'outer' && m.geometry).map((m) => m.geometry) : [e.geometry];
      for (const g of rings) {
        if (!g || g.length < 4) continue;
        const ring = simplify(g.map((p) => project(p.lat, p.lon)), 3);
        if (ring.length < 3) continue;
        (t.natural === 'water' ? water : parks).push(flat(ring));
      }
    }
  }
  buildings.sort((a, b) => a.d - b.d);
  return { buildings: buildings.slice(0, 22_000).flatMap((b) => b.v), roads, water, parks };
}

async function buildLine(def) {
  const raw = def.relation
    ? chainRelation(metro.find((e) => e.type === 'relation' && e.id === def.relation))
    : chainNamed(def);
  const rawPts = raw.map((r) => r.p);
  const { points: res, src } = resample(rawPts, STEP);
  const xs = smooth(res.map((p) => p[0]), 3, 3);
  const zs = smooth(res.map((p) => p[1]), 3, 3);
  let pts = xs.map((x, i) => [x, zs[i]]);
  let tunnel = src.map((j) => raw[j].tunnel && raw[j + 1].tunnel);
  // Terminals need tail track: room for the whole train behind the platform and an overrun past it.
  const TAIL = 220;
  const extend = (atEnd, n) => {
    const a = atEnd ? pts.at(-1) : pts[0];
    const b = atEnd ? pts.at(-11) : pts[10];
    const len = dist(a, b) || 1;
    const add = Array.from({ length: n }, (_, k) => {
      const d = STEP * (k + 1);
      return [a[0] + ((a[0] - b[0]) / len) * d, a[1] + ((a[1] - b[1]) / len) * d];
    });
    pts = atEnd ? pts.concat(add) : add.reverse().concat(pts);
    const flags = new Array(n).fill(atEnd ? tunnel.at(-1) : tunnel[0]);
    tunnel = atEnd ? tunnel.concat(flags) : flags.concat(tunnel);
  };
  let stations = buildStations(def, pts, cumulative(pts));
  if (stations[0].s < TAIL) extend(false, Math.ceil((TAIL - stations[0].s) / STEP));
  stations = buildStations(def, pts, cumulative(pts));
  const after = cumulative(pts).at(-1) - stations.at(-1).s;
  if (after < TAIL) extend(true, Math.ceil((TAIL - after) / STEP));
  const cum = cumulative(pts);
  const first = Math.max(0, Math.floor((stations[0].s - TAIL) / STEP));
  const last = Math.min(pts.length, Math.ceil((stations.at(-1).s + TAIL) / STEP) + 1);
  const tPts = pts.slice(first, last);
  const tCum = cumulative(tPts);
  const tTunnel = tunnel.slice(first, last);
  const tStations = stations.map((s) => ({ ...s, s: s.s - cum[first] }));
  const { ground, rail } = await buildProfile(def, tPts, tCum, tTunnel, tStations);
  const openIdx = def.openUntil ? tStations.findIndex((s) => s.name.startsWith(def.openUntil)) : -1;
  const stationOut = tStations.map((s, i) => ({
    name: s.name,
    kn: s.kn,
    hi: s.hi,
    s: Math.round(s.s),
    side: platformSide(s, tPts, tCum),
    under: tTunnel[Math.min(tPts.length - 1, Math.round(s.s / STEP))],
    ...(def.status === 'construction' || (openIdx >= 0 && i > openIdx) ? { uc: true } : {}),
  }));

  console.log(`${def.id}: fetching surroundings…`);
  const ctx = buildContext(await contextFor(def, tPts), tPts, tCum, stationOut);

  const under = [];
  tTunnel.forEach((u, i) => {
    if (u && (i === 0 || !tTunnel[i - 1])) under.push([i * STEP, i * STEP]);
    if (u) under[under.length - 1][1] = i * STEP;
  });
  const out = {
    id: def.id, name: def.name, kn: def.kn, color: def.color, status: def.status, step: STEP,
    x: tPts.map((p) => dm(p[0])), z: tPts.map((p) => dm(p[1])),
    ground: ground.map(cm), rail: rail.map(cm),
    under, stations: stationOut, ...ctx,
  };
  await writeFile(new URL(`${def.id}.json`, OUT), JSON.stringify(out));
  const km = (tCum[tCum.length - 1] / 1000).toFixed(2);
  console.log(`${def.id}: ${km} km, ${stationOut.length} stations, ${ctx.buildings.length / 7} buildings, ${ctx.roads.length} roads, ${ctx.water.length} water`);
  console.log('  ' + stationOut.map((s) => `${s.name}${s.side === 'R' ? ' [R]' : ''}${s.under ? ' [UG]' : ''}${s.uc ? ' [u/c]' : ''}`).join(' | '));
  return { ...def, pts: tPts, stations: stationOut };
}

async function buildNetwork(built) {
  await fetchRaw('proposed', `[out:json][timeout:120];(way["railway"="proposed"]["name"~"Orange Line|Red Line|Hosahalli|Kanaka|Sarjapur",i](${BBOX}););out tags geom;`);
  const proposed = JSON.parse(await readFile(new URL('proposed.json', RAW))).elements;
  const poly = (pts) => simplify(pts, 25).flatMap(([x, z]) => [Math.round(x), Math.round(z)]);
  const lines = built.map((l) => ({
    id: l.id, name: l.name, color: l.color, status: l.status, paths: [poly(l.pts)],
    stations: l.stations.map((s) => {
      const i = Math.min(l.pts.length - 1, Math.round(s.s / STEP));
      return [s.name, Math.round(l.pts[i][0]), Math.round(l.pts[i][1]), s.uc ? 1 : 0];
    }),
  }));
  for (const [name, color, re] of [['Orange Line (planned)', '#f08030', /Orange/i], ['Red Line (planned)', '#d93025', /Red Line|Sarjapur/i], ['Hosahalli–Kadabagere (planned)', '#8a8a8a', /Hosahalli|Kanaka/i]]) {
    const paths = proposed.filter((w) => re.test(w.tags.name)).map((w) => poly(w.geometry.map((g) => project(g.lat, g.lon))));
    if (paths.length) lines.push({ id: name.split(' ')[0].toLowerCase(), name, color, status: 'planned', paths, stations: [] });
  }
  await writeFile(new URL('network.json', OUT), JSON.stringify({ lines }));
}

await mkdir(OUT, { recursive: true });
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const built = [];
for (const def of LINES) if (!only.length || only.includes(def.id)) built.push(await buildLine(def));
if (!only.length) await buildNetwork(built);
