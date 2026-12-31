// Small geometry helpers shared by the data build scripts.
const M_PER_DEG_LAT = 110_600;

/** Local metres around a city centre: x = east, z = south (matches the three.js ground plane). */
export function projection(lat0, lon0) {
  const mLon = 111_320 * Math.cos((lat0 * Math.PI) / 180);
  return {
    project: (lat, lon) => [(lon - lon0) * mLon, -(lat - lat0) * M_PER_DEG_LAT],
    unproject: ([x, z]) => [lat0 - z / M_PER_DEG_LAT, lon0 + x / mLon],
  };
}

export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function cumulative(points) {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1] + dist(points[i - 1], points[i]));
  return out;
}

/** Closest point on a polyline: chainage s, distance d, signed lateral offset (right positive). */
export function projectOnto(points, cum, p, from = 1, to = points.length - 1) {
  let best = { s: 0, d: Infinity, lat: 0, i: 0 };
  for (let i = Math.max(1, from); i <= Math.min(points.length - 1, to); i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2));
    const d = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
    if (d < best.d) {
      const len = Math.sqrt(len2);
      // x east, z south: the right-hand normal of heading (dx, dz) is (-dz, dx).
      const lat = ((p[0] - a[0]) * -dz + (p[1] - a[1]) * dx) / len;
      best = { s: cum[i - 1] + t * len, d, lat, i: i - 1 };
    }
  }
  return best;
}

/** Spatial hash over a finely sampled track for fast nearest-point lookups. */
export class TrackIndex {
  constructor(points, cum, cell = 60) {
    this.points = points;
    this.cum = cum;
    this.cell = cell;
    this.map = new Map();
    points.forEach(([x, z], i) => {
      const key = `${Math.floor(x / cell)},${Math.floor(z / cell)}`;
      if (!this.map.has(key)) this.map.set(key, []);
      this.map.get(key).push(i);
    });
  }

  nearest(p, max = 300) {
    const cx = Math.floor(p[0] / this.cell);
    const cz = Math.floor(p[1] / this.cell);
    const reach = Math.ceil(max / this.cell);
    let best = -1;
    let bd = max * max;
    for (let ring = 0; ring <= reach; ring++) {
      for (let dx = -ring; dx <= ring; dx++) {
        for (let dz = -ring; dz <= ring; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
          for (const i of this.map.get(`${cx + dx},${cz + dz}`) ?? []) {
            const d = (this.points[i][0] - p[0]) ** 2 + (this.points[i][1] - p[1]) ** 2;
            if (d < bd) {
              bd = d;
              best = i;
            }
          }
        }
      }
      if (best >= 0 && bd <= (ring * this.cell) ** 2) break;
    }
    return best < 0 ? undefined : projectOnto(this.points, this.cum, p, best - 1, best + 2);
  }
}

/** Resample a polyline every `step` metres. Returns points plus the source segment of each. */
export function resample(points, step) {
  const cum = cumulative(points);
  const n = Math.floor(cum[cum.length - 1] / step) + 1;
  const out = [];
  const src = [];
  let j = 1;
  for (let k = 0; k < n; k++) {
    const s = k * step;
    while (j < points.length - 1 && cum[j] < s) j++;
    const t = (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
    out.push([points[j - 1][0] + (points[j][0] - points[j - 1][0]) * t, points[j - 1][1] + (points[j][1] - points[j - 1][1]) * t]);
    src.push(j - 1);
  }
  return { points: out, src };
}

/** Moving-average smoothing that keeps both end points fixed. */
export function smooth(values, radius, passes = 1) {
  let v = values.slice();
  for (let p = 0; p < passes; p++) {
    const next = v.slice();
    for (let i = 1; i < v.length - 1; i++) {
      const r = Math.min(radius, i, v.length - 1 - i);
      let sum = 0;
      for (let k = i - r; k <= i + r; k++) sum += v[k];
      next[i] = sum / (2 * r + 1);
    }
    v = next;
  }
  return v;
}

export function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [i0, i1] = stack.pop();
    const segment = [points[i0], points[i1]];
    const cum = [0, dist(points[i0], points[i1])];
    let max = 0;
    let idx = -1;
    for (let i = i0 + 1; i < i1; i++) {
      const d = projectOnto(segment, cum, points[i]).d;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tolerance) {
      keep[idx] = 1;
      stack.push([i0, idx], [idx, i1]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

export function ringArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  return a / 2;
}

/** Simplify a closed ring (drops the duplicate closing point). */
export function simplifyRing(ring, tolerance) {
  const open = ring.length > 1 && dist(ring[0], ring[ring.length - 1]) < 0.01 ? ring.slice(0, -1) : ring;
  if (open.length < 4) return open;
  let far = 1;
  for (let i = 2; i < open.length; i++) if (dist(open[0], open[i]) > dist(open[0], open[far])) far = i;
  const a = simplify(open.slice(0, far + 1), tolerance);
  const b = simplify([...open.slice(far), open[0]], tolerance);
  return a.concat(b.slice(1, -1));
}

/** Splice holes into the outer ring through zero-width bridges, so one ring renders them. */
export function keyhole(outer, holes) {
  let ring = ringArea(outer) < 0 ? outer.slice().reverse() : outer.slice();
  for (const h of holes) {
    const hole = ringArea(h) > 0 ? h.slice().reverse() : h;
    let best = [Infinity, 0, 0];
    for (let i = 0; i < ring.length; i++) for (let j = 0; j < hole.length; j++) {
      const d = dist(ring[i], hole[j]);
      if (d < best[0]) best = [d, i, j];
    }
    const [, i, j] = best;
    ring = [...ring.slice(0, i + 1), ...hole.slice(j), ...hole.slice(0, j + 1), ...ring.slice(i)];
  }
  return ring;
}

/** Minimum-area rectangle aligned with one of the polygon edges. */
export function orientedBox(ring) {
  let best = null;
  for (let i = 1; i <= ring.length; i++) {
    const a = ring[i - 1];
    const b = ring[i % ring.length];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    let minU = Infinity;
    let maxU = -Infinity;
    let minV = Infinity;
    let maxV = -Infinity;
    for (const [x, z] of ring) {
      const u = x * c + z * s;
      const v = -x * s + z * c;
      minU = Math.min(minU, u);
      maxU = Math.max(maxU, u);
      minV = Math.min(minV, v);
      maxV = Math.max(maxV, v);
    }
    const area = (maxU - minU) * (maxV - minV);
    if (!best || area < best.area) {
      const u = (minU + maxU) / 2;
      const v = (minV + maxV) / 2;
      best = { area, cx: u * c - v * s, cz: u * s + v * c, w: maxU - minU, d: maxV - minV, angle: ang };
    }
  }
  return best;
}
