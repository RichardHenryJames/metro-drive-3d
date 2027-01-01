// Builds public/data/{city}/*.json for every metro line in cities.mjs:
// tracks and stations (OpenStreetMap), terrain (SRTM) and the surroundings (Overture Maps).
//   node scripts/build-data.mjs [city[/line]…]
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { CITIES, PLANNED } from './cities.mjs';
import { TrackIndex, cumulative, dist, keyhole, orientedBox, projectOnto, projection, resample, ringArea, simplify, simplifyRing, smooth } from './lib-geo.mjs';
import { osm } from './osm.mjs';
import { overture } from './overture.mjs';

const RAW = new URL('../data/raw/', import.meta.url);
const OUT = new URL('../public/data/', import.meta.url);
const STEP = 4;
const ELEVATED_HEIGHT = 12.5;
const DEPTH = 15;
const MAX_GRADE = 0.038;
const FOOTPRINT_REACH = 75;
const BOX_REACH = 170;

const dm = (v) => Math.round(v * 10);
const cm = (v) => Math.round(v * 100);
const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};
const cleanName = (s) =>
  s
    .replace(/\s*\((u\/c|proposed|under construction|[\w ]*line)\)/gi, '')
    .replace(/\s*metro station\b/gi, '')
    .replace(/(?<!\b(railway|rail|bus|police|fire|central|power))\s+station$/i, '')
    .replace(/\s+metro$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

// ---------------------------------------------------------------- OpenStreetMap

async function cityData(city) {
  const [s, w, n, e] = city.bbox;
  const box = `${s},${w},${n},${e}`;
  const ids = city.lines.map((l) => l.relation).filter(Boolean);
  const elements = await osm(
    `osm-${city.key}`,
    `[out:json][timeout:300][maxsize:536870912];
    ${ids.length ? `relation(id:${ids.join(',')})->.rels; .rels out body; way(r.rels); out geom; node(r.rels); out body;` : ''}
    (way["railway"~"^(subway|light_rail|construction|proposed)$"](${box}); way["railway"="platform"](${box}); way["public_transport"="platform"]["subway"="yes"](${box}););
    out geom;
    (node["station"="subway"](${box}); node["railway"~"^(station|stop|halt|construction|proposed)$"](${box}); node["construction:railway"](${box}); node["public_transport"="stop_position"]["subway"="yes"](${box}););
    out body;`,
  );
  const nodes = new Map();
  const ways = new Map();
  const relations = new Map();
  for (const el of elements) {
    if (el.type === 'node') nodes.set(el.id, { ...nodes.get(el.id), ...el, tags: { ...nodes.get(el.id)?.tags, ...el.tags } });
    else if (el.type === 'way' && el.geometry) ways.set(el.id, el);
    else if (el.type === 'relation') relations.set(el.id, el);
  }
  return { nodes, ways: [...ways.values()], byWay: ways, relations };
}

const isTunnel = (t = {}) => (t.tunnel && t.tunnel !== 'no') || Number(t.layer) < 0;
const isGrade = (t = {}) => !isTunnel(t) && (!t.bridge || t.bridge === 'no') && !(Number(t.layer) > 0);
const wayPoints = (w, project) => w.geometry.map((g, i) => ({ p: project(g.lat, g.lon), node: w.nodes?.[i], tunnel: isTunnel(w.tags), grade: isGrade(w.tags) }));

const relationWays = (rel, data) =>
  rel.members.filter((m) => m.type === 'way' && !/platform|stop/.test(m.role)).map((m) => data.byWay.get(m.ref)).filter((w) => w && w.geometry);

/** Join a route relation's track ways into one ordered polyline. */
function chainRelation(rel, data, project) {
  const ways = relationWays(rel, data);
  let line = [];
  ways.forEach((w, i) => {
    let pts = wayPoints(w, project);
    if (i === 0) {
      const next = ways[1] && wayPoints(ways[1], project);
      if (next) {
        const d = (p) => Math.min(dist(p, next[0].p), dist(p, next[next.length - 1].p));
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

function inBox([s, w, n, e], lat, lon) {
  return lat > s && lat < n && lon > w && lon < e;
}

/** Shortest path between two points over the tracks whose ids or names match (or the longest path). */
function chainWays(spec, data, proj) {
  const match = spec.tracks ?? data.ways.filter(
    (w) => ['subway', 'light_rail', 'construction', 'proposed'].includes(w.tags?.railway) && spec.names.some((re) => re.test(w.tags?.name || '')),
  );
  const info = new Map();
  const adj = new Map();
  const link = (a, b, len) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a).push([b, len]);
    adj.get(b).push([a, len]);
  };
  for (const w of match) {
    const pts = wayPoints(w, proj.project);
    pts.forEach((pt, i) => {
      const g = w.geometry[i];
      if (!spec.avoid || !inBox(spec.avoid, g.lat, g.lon)) info.set(pt.node, pt);
    });
    for (let i = 1; i < pts.length; i++) {
      if (info.has(pts[i - 1].node) && info.has(pts[i].node)) link(pts[i - 1].node, pts[i].node, dist(pts[i - 1].p, pts[i].p));
    }
  }
  if (!adj.size) throw new Error(`no tracks for ${spec.names ?? 'the route relation'}`);
  // Bridge small gaps in the mapping, penalised so real track is preferred.
  const ends = [...adj.keys()].filter((n) => adj.get(n).length === 1);
  for (const a of ends) {
    const pa = info.get(a).p;
    let best = null;
    for (const b of adj.keys()) {
      const d = dist(pa, info.get(b).p);
      if (b !== a && d < 150 && d > 0.01 && !adj.get(a).some(([x]) => x === b) && (!best || d < best[1])) best = [b, d];
    }
    if (best) link(a, best[0], best[1] * 3 + 50);
  }
  if (spec.gap) {
    // Lines under construction are mapped in pieces: join the closest pieces up to `gap` metres apart.
    const root = new Map();
    const find = (n) => {
      let r = n;
      while (root.has(r)) r = root.get(r);
      while (n !== r) {
        const next = root.get(n);
        root.set(n, r);
        n = next;
      }
      return r;
    };
    const union = (a, b) => {
      const ra = find(a);
      const rb = find(b);
      if (ra === rb) return false;
      root.set(ra, rb);
      return true;
    };
    for (const [a, links] of adj) for (const [b] of links) union(a, b);
    const joins = [];
    for (const a of ends) {
      for (const b of adj.keys()) {
        const d = dist(info.get(a).p, info.get(b).p);
        if (d < spec.gap && find(a) !== find(b)) joins.push([d, a, b]);
      }
    }
    for (const [d, a, b] of joins.sort((x, y) => x[0] - y[0])) if (union(a, b)) link(a, b, d * 3 + 50);
  }
  const dijkstra = (start) => {
    const d = new Map([[start, 0]]);
    const prev = new Map();
    const heap = [[0, start]];
    const push = (item) => {
      heap.push(item);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= heap[i][0]) break;
        [heap[p], heap[i]] = [heap[i], heap[p]];
        i = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let i = 0; ; ) {
          let c = 2 * i + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[i][0] <= heap[c][0]) break;
          [heap[i], heap[c]] = [heap[c], heap[i]];
          i = c;
        }
      }
      return top;
    };
    while (heap.length) {
      const [du, u] = pop();
      if (du > d.get(u)) continue;
      for (const [v, len] of adj.get(u)) {
        if (du + len < (d.get(v) ?? Infinity)) {
          d.set(v, du + len);
          prev.set(v, u);
          push([du + len, v]);
        }
      }
    }
    return { d, prev };
  };
  const path = (tree, to) => {
    const out = [];
    for (let c = to; c !== undefined; c = tree.prev.get(c)) out.push(info.get(c));
    return out.reverse();
  };
  if (spec.from) {
    const nearestNode = (ll, among) => {
      const p = proj.project(...ll);
      let best = null;
      for (const n of among) if (best === null || dist(info.get(n).p, p) < dist(info.get(best).p, p)) best = n;
      return best;
    };
    const tree = dijkstra(nearestNode(spec.from, adj.keys()));
    return path(tree, nearestNode(spec.to, tree.d.keys()));
  }
  // Without fixed ends: the longest shortest path through any connected part.
  const seen = new Set();
  let best = [];
  let bestLength = -1;
  const farthest = (tree, start) => {
    let far = start;
    for (const [k, v] of tree.d) if (v > tree.d.get(far)) far = k;
    return far;
  };
  for (const n of adj.keys()) {
    if (seen.has(n)) continue;
    const first = dijkstra(n);
    for (const k of first.d.keys()) seen.add(k);
    const far = farthest(first, n);
    const second = dijkstra(far);
    const end = farthest(second, far);
    if (second.d.get(end) > bestLength) {
      bestLength = second.d.get(end);
      best = path(second, end);
    }
  }
  return best;
}

function stationCandidates(def, data, proj, index, length) {
  const toCandidate = (n) => ({ tags: n.tags, p: proj.project(n.lat, n.lon) });
  let stops = [];
  if (def.relation) {
    stops = data.relations
      .get(def.relation)
      .members.filter((m) => m.type === 'node' && /^(stop|station)/.test(m.role))
      .map((m) => data.nodes.get(m.ref))
      .filter((n) => n?.tags?.name)
      .map(toCandidate);
    // Unfinished lines often list only a few stops; then add the station nodes beside the track.
    if (stops.length > Math.max(1, length / 4000)) return stops;
  }
  const mapped = [...data.nodes.values()]
    .filter((n) => {
      const t = n.tags || {};
      if (!t.name || /proposed|depot|yard/i.test(t.name)) return false;
      return (
        t.station === 'subway' ||
        /\(u\/c\)/i.test(t.name) ||
        t['construction:railway'] === 'station' ||
        (t.public_transport === 'stop_position' && t.subway === 'yes') ||
        (def.status === 'construction' && /construction/.test(t.railway || ''))
      );
    })
    .map(toCandidate)
    .filter((c) => (index.nearest(c.p, 90)?.d ?? Infinity) < 90)
    .sort((a, b) => /\(u\/c\)/i.test(a.tags.name) - /\(u\/c\)/i.test(b.tags.name));
  return [...stops, ...mapped];
}

function buildStations(candidates, pts, cum, localLang, data, proj) {
  const found = [];
  for (const c of candidates) {
    const pr = projectOnto(pts, cum, c.p);
    if (pr.d > 120 || /\bramp\b/i.test(c.tags.name)) continue;
    const name = cleanName(c.tags['name:en'] || c.tags.name);
    let local = c.tags[`name:${localLang}`];
    let hi = c.tags['name:hi'];
    if (!local) {
      // The local-script name is often mapped on the station node rather than the stop.
      for (const n of data.nodes.values()) {
        if (!n.tags?.[`name:${localLang}`] || dist(proj.project(n.lat, n.lon), c.p) > 250) continue;
        local = n.tags[`name:${localLang}`];
        hi ??= n.tags['name:hi'];
        break;
      }
    }
    const dup = found.find((f) => f.name === name || Math.abs(f.s - pr.s) < 250);
    if (dup) {
      dup.kn ??= local;
      dup.hi ??= hi;
      continue;
    }
    found.push({ name, kn: local, hi, s: pr.s });
  }
  return found.sort((a, b) => a.s - b.s);
}

// An island platform sits between the two tracks (right of this one); side platforms are left.
function platformSide(station, platforms, pts, cum) {
  let left = 0;
  let right = 0;
  for (const centre of platforms) {
    if (Math.abs(centre[0] - station.p[0]) > 150 || Math.abs(centre[1] - station.p[1]) > 150) continue;
    const pr = projectOnto(pts, cum, centre);
    if (Math.abs(pr.s - station.s) > 110 || pr.d > 14) continue;
    if (pr.lat > 1) right++;
    else if (pr.lat < -1) left++;
  }
  return right > 0 && left === 0 ? 'R' : 'L';
}

// ---------------------------------------------------------------- terrain

async function elevations(key, latlons) {
  const file = new URL(`elev-${key}.json`, RAW);
  const locations = latlons.map((p) => p.map((v) => v.toFixed(5)).join(','));
  if (existsSync(file)) {
    const cached = JSON.parse(await readFile(file));
    if (cached.key === locations.join('|')) return cached.values;
  }
  const values = [];
  for (let i = 0; i < locations.length; i += 100) {
    const url = `https://api.opentopodata.org/v1/srtm30m?locations=${locations.slice(i, i + 100).join('|')}`;
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(url).catch(() => null);
      if (res?.ok) {
        values.push(...(await res.json()).results.map((r) => r.elevation));
        break;
      }
      if (attempt > 5) throw new Error(`elevation ${res?.status}`);
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
    }
    await new Promise((r) => setTimeout(r, 1100));
  }
  const fallback = values.find((v) => v != null) ?? 0;
  const filled = values.map((v) => v ?? fallback);
  await writeFile(file, JSON.stringify({ key: locations.join('|'), values: filled }));
  return filled;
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
    if (p && i > p[0] && node[i - 1] !== undefined) node[i] = node[i - 1];
    else {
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
  for (let pass = 0; pass < 60; pass++) r = r.map((v, i) => (fixed[i] || i === 0 || i === r.length - 1 ? v : (r[i - 1] + v + r[i + 1]) / 3));
  return r;
}

async function buildProfile(city, def, proj, pts, cum, tunnel, grade, stations) {
  const every = 25;
  const idx = [];
  for (let i = 0; i < pts.length; i += every) idx.push(i);
  if (idx[idx.length - 1] !== pts.length - 1) idx.push(pts.length - 1);
  const elev = await elevations(`${city.key}-${def.id}`, idx.map((i) => proj.unproject(pts[i])));
  const ground = new Array(pts.length);
  for (let k = 1; k < idx.length; k++) {
    for (let i = idx[k - 1]; i <= idx[k]; i++) {
      const t = (i - idx[k - 1]) / (idx[k] - idx[k - 1] || 1);
      ground[i] = elev[k - 1] + (elev[k] - elev[k - 1]) * t;
    }
  }
  // SRTM sees buildings as terrain, so smooth heavily (about ±300 m), then set heights
  // relative to the lowest point of the line.
  const smoothed = smooth(ground, 75, 3);
  const base = Math.floor(Math.min(...smoothed));
  const local = smoothed.map((v) => v - base);

  let dd = null;
  if (def.doubleDecker) {
    const [a, b] = def.doubleDecker.map((n) => stations.find((s) => s.name.includes(n))?.s);
    if (a != null && b != null) dd = [a - 60, b + 60];
  }
  const target = pts.map((_, i) => {
    if (tunnel[i]) return local[i] - DEPTH;
    if (grade[i]) return local[i] + 0.8;
    return local[i] + (dd && cum[i] > dd[0] && cum[i] < dd[1] ? 16.5 : ELEVATED_HEIGHT);
  });
  const half = Math.ceil(((def.cars ?? 6) * 11 + 22) / STEP);
  const platforms = stations.map((st) => {
    const c = Math.min(pts.length - 1, Math.round(st.s / STEP));
    return [Math.max(0, c - half), Math.min(pts.length - 1, c + half), target[c]];
  });
  return { ground: local, rail: solveProfile(target, platforms) };
}

// ---------------------------------------------------------------- surroundings (Overture)

// Downloads are cached by the area asked for, so a changed route is fetched again.
async function cached(name, boxes, run) {
  const file = new URL(`ov-${name}-${Math.round(hash(JSON.stringify(boxes)) * 1e8)}.json`, RAW);
  if (existsSync(file)) return JSON.parse(await readFile(file));
  const rows = await run(boxes);
  await writeFile(file, JSON.stringify(rows));
  return rows;
}

/** Lat/lon boxes covering the line in ~1.5 km pieces, padded by `pad` metres. */
function corridor(pts, proj, pad) {
  const boxes = [];
  for (let i = 0; i < pts.length; i += 375) {
    const part = pts.slice(i, i + 376);
    const xs = part.map((p) => p[0]);
    const zs = part.map((p) => p[1]);
    const [n, w] = proj.unproject([Math.min(...xs) - pad, Math.min(...zs) - pad]);
    const [s, e] = proj.unproject([Math.max(...xs) + pad, Math.max(...zs) + pad]);
    boxes.push({ w, s, e, n });
  }
  return boxes;
}

const geometryRows = (rows) => {
  const seen = new Set();
  return rows.filter((r) => r.g && !seen.has(r.id) && seen.add(r.id)).map((r) => ({ ...r, g: JSON.parse(r.g) }));
};

const ROAD_CLASS = { motorway: 1, trunk: 1, primary: 2, secondary: 3, tertiary: 4, residential: 5, unclassified: 5, living_street: 5 };
const ROAD_WIDTH = [0, 13, 12, 10, 8, 6];
const TALL = { mumbai: 1.45, kolkata: 1.1, hyderabad: 1.05, kochi: 0.85, jaipur: 0.85, agra: 0.8, meerut: 0.85, indore: 0.9, bhopal: 0.9 };

function buildingHeight(city, b, area) {
  if (b.height > 2) return Math.min(b.height, 200);
  if (b.num_floors > 0) return Math.min(b.num_floors * 3.1 + 0.8, 200);
  const r = hash(b.id);
  const commercial = /commercial|retail|office|civic|hotel|education|medical/.test(`${b.subtype} ${b.class}`);
  let h = commercial ? 9 + r * 14 : 5.5 + r * r * 9;
  if (area > 450 && r > 0.55) h += 7 + hash(`${b.id}t`) * 12;
  if (city === 'mumbai' && r > 0.93 && area > 200) h = 35 + hash(`${b.id}m`) * 60;
  return h * (TALL[city] ?? 1);
}

const buildingType = (b) => {
  const kind = `${b.subtype} ${b.class}`;
  if (/industrial|warehouse|shed|roof|hangar/.test(kind)) return 2;
  return /commercial|retail|office|hotel|civic/.test(kind) ? 1 : 0;
};

function processBuildings(cityKey, rows, proj, index, stations, stationReach) {
  const footprints = [];
  const boxes = [];
  for (const b of geometryRows(rows)) {
    const polys = b.g.type === 'Polygon' ? [b.g.coordinates] : b.g.type === 'MultiPolygon' ? b.g.coordinates : [];
    for (const poly of polys) {
      if (!poly?.[0]?.length) continue;
      let ring = poly[0].map(([lon, lat]) => proj.project(lat, lon));
      const area = Math.abs(ringArea(ring));
      if (area < 28 || area > 40_000) continue;
      const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length;
      const cz = ring.reduce((a, p) => a + p[1], 0) / ring.length;
      const centre = index.nearest([cx, cz], BOX_REACH + 10);
      if (!centre || centre.d > BOX_REACH) continue;
      // Keep the viaduct, tracks and station boxes clear of buildings.
      const reach = Math.sqrt(area) * 0.75;
      if (centre.d < 8 + reach * 0.5) continue;
      if (centre.d < 30 + reach && stations.some((s) => Math.abs(s.s - centre.s) < stationReach)) continue;
      const h = buildingHeight(cityKey, b, area);
      const type = buildingType(b);
      if (centre.d < FOOTPRINT_REACH) {
        ring = simplifyRing(ring, 0.8);
        if (ring.length > 24) ring = simplifyRing(ring, 2.5);
        if (ring.length < 3 || ring.length > 40) continue;
        if (ring.some((p) => (index.nearest(p, 12)?.d ?? Infinity) < 7.5)) continue;
        footprints.push({ d: centre.d, v: [ring.length, dm(h), type, ...ring.flatMap(([x, z]) => [dm(x), dm(z)])] });
      } else {
        const box = orientedBox(ring);
        if (!box || box.w > 170 || box.d > 170) continue;
        boxes.push({ d: centre.d, v: [dm(box.cx), dm(box.cz), dm(box.w), dm(box.d), Math.round((box.angle * 180) / Math.PI), dm(h), type] });
      }
    }
  }
  footprints.sort((a, b) => a.d - b.d);
  boxes.sort((a, b) => a.d - b.d);
  return { footprints: footprints.slice(0, 26_000).flatMap((f) => f.v), buildings: boxes.slice(0, 24_000).flatMap((f) => f.v) };
}

function slicePolyline(points, cum, a, b) {
  const at = (s) => {
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t];
  };
  return [at(a), ...points.filter((_, i) => cum[i] > a && cum[i] < b), at(b)];
}

const covers = (between, t) => !between || (t >= between[0] && t <= between[1]);

function processRoads(rows, proj, index) {
  const roads = [];
  for (const r of geometryRows(rows)) {
    const cls = ROAD_CLASS[r.class];
    if (!cls || r.g.type !== 'LineString') continue;
    const points = r.g.coordinates.map(([lon, lat]) => proj.project(lat, lon));
    const cum = cumulative(points);
    const total = cum[cum.length - 1];
    const oneway = (r.access_restrictions || []).some((a) => a.access_type === 'denied' && a.when?.heading === 'backward' && !a.when.mode) ? 1 : 0;
    const width = r.width_rules?.[0]?.value || ROAD_WIDTH[cls] * (oneway || r.class === 'motorway' ? 0.75 : 1);
    const cuts = new Set([0, 1]);
    for (const rule of [...(r.level_rules || []), ...(r.road_flags || [])]) for (const t of rule.between || []) cuts.add(t);
    const stops = [...cuts].sort((a, b) => a - b);
    for (let k = 1; k < stops.length; k++) {
      const [a, b] = [stops[k - 1], stops[k]];
      if (b - a < 0.002) continue;
      const mid = (a + b) / 2;
      const flags = (r.road_flags || []).filter((f) => covers(f.between, mid)).flatMap((f) => f.values || []);
      if (flags.includes('is_tunnel')) continue;
      const level = flags.includes('is_bridge') ? Math.max(1, (r.level_rules || []).find((l) => covers(l.between, mid))?.value ?? 1) : 0;
      const piece = simplify(stops.length > 2 ? slicePolyline(points, cum, a * total, b * total) : points, 1.5);
      if (!piece.some((p) => index.nearest(p, 140))) continue;
      roads.push({ c: cls, l: level, w: dm(width), o: oneway, p: piece.flatMap(([x, z]) => [dm(x), dm(z)]) });
    }
  }
  return roads;
}

const PARKS = ['park', 'garden', 'grass', 'recreation_ground', 'forest', 'cemetery', 'golf_course', 'playground', 'pitch', 'village_green', 'meadow', 'nature_reserve'];

function rings(geometry, proj, minArea) {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
  const out = [];
  for (const poly of polys) {
    if (!poly?.length) continue;
    const toLocal = (ring) => simplifyRing(ring.map(([lon, lat]) => proj.project(lat, lon)), 3);
    const outer = toLocal(poly[0]);
    if (outer.length < 3 || Math.abs(ringArea(outer)) < minArea) continue;
    const holes = poly.slice(1).map(toLocal).filter((h) => h.length >= 3 && Math.abs(ringArea(h)) > 2000);
    const ring = holes.length ? keyhole(outer, holes) : outer;
    out.push(ring.flatMap(([x, z]) => [dm(x), dm(z)]));
  }
  return out;
}

async function surroundings(city, def, proj, pts, cum, stations) {
  const key = `${city.key}-${def.id}`;
  const index = new TrackIndex(pts, cum);
  const buildingRows = await cached(`${key}-buildings`, corridor(pts, proj, BOX_REACH + 20), (boxes) =>
    overture('buildings', 'building', boxes, (src, where) => `SELECT id, height, num_floors, subtype, class, ST_AsGeoJSON(geometry) AS g FROM ${src} WHERE ${where}`),
  );
  const roadRows = await cached(`${key}-roads`, corridor(pts, proj, 110), (boxes) =>
    overture(
      'transportation',
      'segment',
      boxes,
      (src, where) =>
        `SELECT id, class, road_flags, level_rules, width_rules, access_restrictions, ST_AsGeoJSON(geometry) AS g FROM ${src}
         WHERE ${where} AND subtype = 'road' AND class IN (${Object.keys(ROAD_CLASS).map((c) => `'${c}'`).join(',')})`,
    ),
  );
  // One box for the whole line, so each water body is clipped exactly once.
  const all = corridor(pts, proj, 1200);
  const whole = { w: Math.min(...all.map((b) => b.w)), s: Math.min(...all.map((b) => b.s)), e: Math.max(...all.map((b) => b.e)), n: Math.max(...all.map((b) => b.n)) };
  const envelope = `ST_MakeEnvelope(${whole.w}, ${whole.s}, ${whole.e}, ${whole.n})`;
  const waterRows = await cached(`${key}-water`, [whole], (boxes) =>
    overture(
      'base',
      'water',
      boxes,
      (src, where) =>
        `SELECT id, ST_AsGeoJSON(ST_Intersection(geometry, ${envelope})) AS g FROM ${src}
         WHERE ${where} AND ST_GeometryType(geometry) IN ('POLYGON', 'MULTIPOLYGON')`,
    ),
  );
  const parkRows = await cached(`${key}-parks`, corridor(pts, proj, 220), (boxes) =>
    overture(
      'base',
      'land_use',
      boxes,
      (src, where) => `SELECT id, ST_AsGeoJSON(geometry) AS g FROM ${src} WHERE ${where} AND class IN (${PARKS.map((c) => `'${c}'`).join(',')})`,
    ),
  );

  const stationReach = (def.cars ?? 6) * 11 + 20;
  const b = processBuildings(city.key, buildingRows, proj, index, stations, stationReach);
  const near = (ring, reach) => {
    for (let i = 0; i < ring.length; i += 2) if (index.nearest([ring[i] / 10, ring[i + 1] / 10], reach)) return true;
    return false;
  };
  // Keep big water bodies (the sea, rivers) even when their outline is far from the track.
  const water = geometryRows(waterRows)
    .flatMap((r) => rings(r.g, proj, 400))
    .filter((ring) => near(ring, 1200) || ring.length > 40);
  const parks = geometryRows(parkRows)
    .flatMap((r) => rings(r.g, proj, 100))
    .filter((ring) => near(ring, 250));
  return { ...b, roads: processRoads(roadRows, proj, index), water, parks };
}

// ---------------------------------------------------------------- lines and cities

function countFootprints(f) {
  let n = 0;
  for (let i = 0; i < f.length; i += 3 + f[i] * 2) n++;
  return n;
}

/** Famous buildings from scripts/landmarks.json that stand within sight of the line. */
async function landmarksNear(city, proj, pts) {
  const file = new URL('./landmarks.json', import.meta.url);
  if (!existsSync(file)) return [];
  const index = new TrackIndex(pts, cumulative(pts));
  return JSON.parse(await readFile(file))
    .filter((l) => l.city === city.key)
    .map((l) => {
      const [x, z] = proj.project(l.lat, l.lon);
      // Model forward is +Z (south); heading is degrees clockwise from north.
      return { id: l.id, name: l.name, x: Math.round(x), z: Math.round(z), heading: Math.round((Math.PI - ((l.heading ?? 0) * Math.PI) / 180) * 1000) / 1000 };
    })
    .filter((l) => index.nearest([l.x, l.z], 1500));
}

async function buildLine(city, def, data, proj, platforms) {
  const trainLength = (def.cars ?? 6) * 22;
  let raw;
  if (def.relation) {
    const rel = data.relations.get(def.relation);
    raw = chainRelation(rel, data, proj.project);
    // Relations of unfinished lines can list ways out of order, so the chain jumps across the city.
    if (raw.some((r, i) => i && dist(raw[i - 1].p, r.p) > 2000)) raw = chainWays({ tracks: relationWays(rel, data) }, data, proj);
  } else raw = chainWays(def.ways, data, proj);
  if (raw.length < 2) throw new Error('no geometry');
  const { points: res, src } = resample(raw.map((r) => r.p), STEP);
  const xs = smooth(res.map((p) => p[0]), 3, 3);
  const zs = smooth(res.map((p) => p[1]), 3, 3);
  let pts = xs.map((x, i) => [x, zs[i]]);
  let tunnel = src.map((j) => !!(raw[j].tunnel && raw[j + 1].tunnel));
  let grade = src.map((j) => !!(raw[j].grade && raw[j + 1].grade));
  // Short untagged gaps in the mapping are not real ground-level sections.
  for (let i = 0; i < grade.length; ) {
    let j = i;
    while (j < grade.length && grade[j] === grade[i]) j++;
    if (grade[i] && (j - i) * STEP < 600) grade.fill(false, i, j);
    i = j;
  }

  // Terminals need tail track: room for the whole train behind the platform and an overrun past it.
  const TAIL = trainLength / 2 + 150;
  const extend = (atEnd, n) => {
    const a = atEnd ? pts[pts.length - 1] : pts[0];
    const b = atEnd ? pts[pts.length - 11] : pts[10];
    const len = dist(a, b) || 1;
    const add = Array.from({ length: n }, (_, k) => [a[0] + ((a[0] - b[0]) / len) * STEP * (k + 1), a[1] + ((a[1] - b[1]) / len) * STEP * (k + 1)]);
    const repeat = (flags) => {
      const extra = new Array(n).fill(atEnd ? flags[flags.length - 1] : flags[0]);
      return atEnd ? flags.concat(extra) : extra.concat(flags);
    };
    pts = atEnd ? pts.concat(add) : add.reverse().concat(pts);
    tunnel = repeat(tunnel);
    grade = repeat(grade);
  };
  const localLang = city.languages[0];
  const stationsNow = () => {
    const cum = cumulative(pts);
    return buildStations(stationCandidates(def, data, proj, new TrackIndex(pts, cum), cum[cum.length - 1]), pts, cum, localLang, data, proj);
  };
  let stations = stationsNow();
  if (stations.length < 2) throw new Error(`only ${stations.length} stations mapped`);
  if (stations[0].s < TAIL) extend(false, Math.ceil((TAIL - stations[0].s) / STEP));
  stations = stationsNow();
  const after = cumulative(pts).at(-1) - stations.at(-1).s;
  if (after < TAIL) extend(true, Math.ceil((TAIL - after) / STEP));
  const cum = cumulative(pts);
  const first = Math.max(0, Math.floor((stations[0].s - TAIL) / STEP));
  const last = Math.min(pts.length, Math.ceil((stations.at(-1).s + TAIL) / STEP) + 1);
  const tPts = pts.slice(first, last);
  const tCum = cumulative(tPts);
  const tTunnel = tunnel.slice(first, last);
  const tGrade = grade.slice(first, last);
  const tStations = stations.map((s) => ({ ...s, s: s.s - cum[first] }));
  for (const s of tStations) s.p = tPts[Math.min(tPts.length - 1, Math.round(s.s / STEP))];
  const { ground, rail } = await buildProfile(city, def, proj, tPts, tCum, tTunnel, tGrade, tStations);
  const openIdx = def.openUntil ? tStations.findIndex((s) => s.name.startsWith(def.openUntil)) : -1;
  const status = def.status ?? 'open';
  const stationOut = tStations.map((s, i) => ({
    name: s.name,
    kn: s.kn,
    hi: s.hi,
    s: Math.round(s.s),
    side: platformSide(s, platforms, tPts, tCum),
    under: tTunnel[Math.min(tPts.length - 1, Math.round(s.s / STEP))],
    ...(status === 'construction' || (openIdx >= 0 && i > openIdx) ? { uc: true } : {}),
  }));

  const ctx = await surroundings(city, def, proj, tPts, tCum, tStations);
  const under = [];
  tTunnel.forEach((u, i) => {
    if (u && (i === 0 || !tTunnel[i - 1])) under.push([i * STEP, i * STEP]);
    if (u) under[under.length - 1][1] = i * STEP;
  });
  const out = {
    id: def.id, city: city.key, name: def.name, color: def.color, status, step: STEP,
    cars: def.cars ?? 6, gauge: def.gauge ?? 1435, power: def.power, maxKmh: def.maxKmh ?? 80,
    x: tPts.map((p) => dm(p[0])), z: tPts.map((p) => dm(p[1])), ground: ground.map(cm), rail: rail.map(cm),
    under, stations: stationOut, ...ctx, landmarks: await landmarksNear(city, proj, tPts),
  };
  const json = JSON.stringify(out);
  await writeFile(new URL(`${city.key}/${def.id}.json`, OUT), json);
  console.log(
    `${city.key}/${def.id}: ${(tCum.at(-1) / 1000).toFixed(1)} km, ${stationOut.length} stations (${stationOut.filter((s) => s.kn).length} local names), ` +
      `${countFootprints(out.footprints)} footprints + ${out.buildings.length / 7} boxes, ${out.roads.length} roads, ${out.water.length} water, ${(json.length / 1e6).toFixed(2)} MB`,
  );
}

const simplifiedPath = (pts) => simplify(pts, 25).flatMap(([x, z]) => [Math.round(x), Math.round(z)]);
const projectionFor = ({ bbox: [s, w, n, e] }) => projection((s + n) / 2, (w + e) / 2);

async function buildCity(city, only) {
  const proj = projectionFor(city);
  await mkdir(new URL(`${city.key}/`, OUT), { recursive: true });
  const data = await cityData(city);
  const platforms = data.ways
    .filter((w) => w.tags?.railway === 'platform' || w.tags?.public_transport === 'platform')
    .map((w) => proj.project(w.geometry.reduce((a, g) => a + g.lat, 0) / w.geometry.length, w.geometry.reduce((a, g) => a + g.lon, 0) / w.geometry.length));
  const failed = [];
  for (const def of city.lines) {
    if (only.length && !only.includes(def.id)) continue;
    try {
      await buildLine(city, def, data, proj, platforms);
    } catch (error) {
      console.warn(`${city.key}/${def.id}: SKIPPED — ${error.stack?.split('\n').slice(0, 3).join(' ') ?? error.message}`);
      failed.push(`${city.key}/${def.id}`);
    }
  }
  return failed;
}

/** City index and route-map data, rebuilt from whatever line files exist. */
async function writeIndex() {
  const cities = [];
  for (const city of CITIES) {
    const lines = [];
    const map = [];
    const proj = projectionFor(city);
    for (const def of city.lines) {
      const file = new URL(`${city.key}/${def.id}.json`, OUT);
      if (!existsSync(file)) continue;
      const d = JSON.parse(await readFile(file));
      const pts = d.x.map((x, i) => [x / 10, d.z[i] / 10]);
      const cum = cumulative(pts);
      lines.push({
        id: d.id, name: d.name, color: d.color, status: d.status, cars: d.cars, power: d.power, gauge: d.gauge,
        km: Math.round(cum[cum.length - 1] / 100) / 10,
        stations: d.stations.map((st) => [st.name, st.kn ?? '', st.uc ? 1 : 0]),
      });
      map.push({
        id: d.id, name: d.name, color: d.color, status: d.status, paths: [simplifiedPath(pts)],
        stations: d.stations.map((st) => {
          const i = Math.min(pts.length - 1, Math.round(st.s / STEP));
          return [st.name, Math.round(pts[i][0]), Math.round(pts[i][1]), st.uc ? 1 : 0];
        }),
      });
    }
    if (!lines.length) continue;
    if (PLANNED[city.key]) {
      const data = await cityData(city);
      for (const [name, color, re, status = 'planned'] of PLANNED[city.key]) {
        const paths = data.ways
          .filter((w) => w.tags?.railway === (status === 'construction' ? 'construction' : 'proposed') && re.test(w.tags?.name || ''))
          .map((w) => simplifiedPath(w.geometry.map((g) => proj.project(g.lat, g.lon))));
        if (paths.length) map.push({ id: name.split(' ')[0].toLowerCase(), name, color, status, paths, stations: [] });
      }
    }
    await writeFile(new URL(`${city.key}/network.json`, OUT), JSON.stringify({ lines: map }));
    cities.push({ key: city.key, name: city.name, local: city.local, system: city.system, languages: city.languages, lines });
  }
  await writeFile(new URL('index.json', OUT), JSON.stringify({ cities }));
  const total = cities.flatMap((c) => c.lines);
  console.log(`index: ${cities.length} cities, ${total.length} lines, ${total.reduce((a, l) => a + l.km, 0).toFixed(0)} km`);
}

await mkdir(OUT, { recursive: true });
await mkdir(RAW, { recursive: true });
const args = process.argv.slice(2);
const failed = [];
for (const city of CITIES) {
  const wanted = args.filter((a) => a === city.key || a.startsWith(`${city.key}/`));
  if (args.length && !wanted.length) continue;
  const only = wanted.includes(city.key) ? [] : wanted.map((a) => a.split('/')[1]);
  failed.push(...(await buildCity(city, only)));
}
await writeIndex();
if (failed.length) console.log(`skipped: ${failed.join(', ')}`);
