// Small geometry helpers shared by the data build scripts.
export const ORIGIN = [12.9767, 77.5713]; // Majestic, the network's centre
const M_PER_DEG_LAT = 110_600;
const M_PER_DEG_LON = 111_320 * Math.cos((ORIGIN[0] * Math.PI) / 180);

/** Local metres: x = east, z = south (matches the three.js ground plane). */
export const project = (lat, lon) => [(lon - ORIGIN[1]) * M_PER_DEG_LON, -(lat - ORIGIN[0]) * M_PER_DEG_LAT];
export const unproject = ([x, z]) => [ORIGIN[0] - z / M_PER_DEG_LAT, ORIGIN[1] + x / M_PER_DEG_LON];

export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function cumulative(points) {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1] + dist(points[i - 1], points[i]));
  return out;
}

/** Closest point on a polyline: chainage s, distance d, signed lateral offset (right positive). */
export function projectOnto(points, cum, p) {
  let best = { s: 0, d: Infinity, lat: 0, i: 0 };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2));
    const qx = a[0] + dx * t;
    const qz = a[1] + dz * t;
    const d = Math.hypot(p[0] - qx, p[1] - qz);
    if (d < best.d) {
      const len = Math.sqrt(len2);
      // x east, z south: the right-hand normal of heading (dx, dz) is (-dz, dx).
      const lat = ((p[0] - a[0]) * -dz + (p[1] - a[1]) * dx) / len;
      best = { s: cum[i - 1] + t * len, d, lat, i: i - 1 };
    }
  }
  return best;
}

/** Resample a polyline every `step` metres. Returns points plus the source segment of each. */
export function resample(points, step) {
  const cum = cumulative(points);
  const total = cum[cum.length - 1];
  const n = Math.floor(total / step) + 1;
  const out = [];
  const src = [];
  let j = 1;
  for (let k = 0; k < n; k++) {
    const s = k * step;
    while (j < points.length - 1 && cum[j] < s) j++;
    const t = (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
    out.push([
      points[j - 1][0] + (points[j][0] - points[j - 1][0]) * t,
      points[j - 1][1] + (points[j][1] - points[j - 1][1]) * t,
    ]);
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
    let max = 0;
    let idx = -1;
    const cum = [0, dist(points[i0], points[i1])];
    for (let i = i0 + 1; i < i1; i++) {
      const d = projectOnto([points[i0], points[i1]], cum, points[i]).d;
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

/** Minimum-area rectangle aligned with one of the polygon edges. */
export function orientedBox(ring) {
  let best = null;
  for (let i = 1; i < ring.length; i++) {
    const ang = Math.atan2(ring[i][1] - ring[i - 1][1], ring[i][0] - ring[i - 1][0]);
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
