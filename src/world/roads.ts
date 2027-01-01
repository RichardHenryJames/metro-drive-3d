/**
 * Street network: asphalt, lane markings, medians, footpaths, zebra crossings, flyovers,
 * lamps and power lines, plus the lookups that keep other things off the road.
 */
import * as THREE from 'three';
import type { RoadData } from '../line/types';
import { Builder, MATTE, SATIN } from './batch';
import { seeded } from './textures';

export interface Road {
  c: number;
  level: number;
  width: number;
  oneway: boolean;
  /** x, y, z triples. */
  points: Float32Array;
  length: number;
  /** Distance of the street's middle from the line. */
  distance?: number;
}

/** Textured triangle soup for asphalt and paving. */
export interface Ribbon {
  position: number[];
  normal: number[];
  uv: number[];
}

export const ribbon = (): Ribbon => ({ position: [], normal: [], uv: [] });

export function ribbonMesh(r: Ribbon, material: THREE.Material): THREE.Mesh | null {
  if (!r.position.length) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(r.position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(r.normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(r.uv, 2));
  geometry.computeBoundingSphere();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

type P = [number, number, number];

/** Flat quad facing up, textured with u across and v along the road. */
function paveQuad(r: Ribbon, a: P, b: P, c: P, d: P, u0: number, u1: number, v0: number, v1: number): void {
  const up = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 0;
  const quad: [P, number, number][] = [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]];
  for (const k of up ? [0, 1, 2, 3, 4, 5] : [0, 2, 1, 3, 5, 4]) {
    const [p, u, v] = quad[k];
    r.position.push(p[0], p[1], p[2]);
    r.normal.push(0, 1, 0);
    r.uv.push(u, v);
  }
}

const HASH = 32;

/** Number standing for a grid cell, so looking one up allocates nothing. */
export const cellKey = (x: number, z: number): number => (x + 32768) * 65536 + z + 32768;

interface Segment {
  road: Road;
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

interface Junction {
  x: number;
  z: number;
  radius: number;
  /** Major road directions leaving the junction, with their widths. */
  arms: { dx: number; dz: number; width: number; road: Road }[];
}

export interface RoadHit {
  road: Road;
  x: number;
  z: number;
  distance: number;
  /** Unit direction of the road there. */
  dx: number;
  dz: number;
}

export interface StreetSinks {
  asphalt: Ribbon;
  paving: Ribbon;
  /** Markings, kerbs and medians. */
  paint: Builder;
  /** Wire segments as point pairs. */
  wires: number[];
  /** Street lamps: position and yaw. */
  lamps: [number, number, number, number][];
  poles: [number, number, number, number][];
  signals: [number, number, number, number][];
  /** Lit ground patches (x, y, z, radius). */
  pools: number[];
  /** Spots for median shrubs. */
  shrubs: [number, number, number][];
}

export class Streets {
  readonly roads: Road[] = [];
  private readonly segments = new Map<number, Segment[]>();
  private readonly junctions = new Map<number, Junction>();
  private readonly ground: (x: number, z: number) => number;

  constructor(data: RoadData[], ground: (x: number, z: number) => number, clear?: (x: number, z: number, y: number, halfWidth: number) => number) {
    this.ground = ground;
    const groundEnds = new Set<string>();
    for (const r of data) {
      if (r.l) continue;
      for (const k of [0, r.p.length - 2]) groundEnds.add(`${Math.round(r.p[k] / 30)},${Math.round(r.p[k + 1] / 30)}`);
    }
    const nodes = new Map<string, { x: number; z: number; arms: Junction['arms'] }>();
    data.forEach((r, index) => {
      if (r.p.length < 4) return;
      const raw: [number, number][] = [];
      for (let i = 0; i < r.p.length; i += 2) raw.push([r.p[i] / 10, r.p[i + 1] / 10]);
      const pts: [number, number][] = [raw[0]];
      for (let i = 1; i < raw.length; i++) {
        const [ax, az] = raw[i - 1];
        const [bx, bz] = raw[i];
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 12));
        for (let k = 1; k <= n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
      }
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const length = cum[cum.length - 1];
      const rampStart = r.l && groundEnds.has(`${Math.round(r.p[0] / 30)},${Math.round(r.p[1] / 30)}`);
      const rampEnd = r.l && groundEnds.has(`${Math.round(r.p[r.p.length - 2] / 30)},${Math.round(r.p[r.p.length - 1] / 30)}`);
      // Separate heights keep overlapping carriageways from flickering at junctions.
      const lift = (r.c <= 2 ? 0.14 : r.c <= 4 ? 0.11 : 0.08) + (index % 7) * 0.003;
      const points = new Float32Array(pts.length * 3);
      pts.forEach(([x, z], i) => {
        let h = r.l * 6.5;
        if (rampStart) h *= Math.min(1, cum[i] / 70);
        if (rampEnd) h *= Math.min(1, (length - cum[i]) / 70);
        let y = ground(x, z) + lift + h;
        if (r.l && clear) y = clear(x, z, y, r.w / 20);
        points.set([x, y, z], i * 3);
      });
      const road: Road = { c: r.c, level: r.l, width: r.w / 10, oneway: !!r.o, points, length };
      this.roads.push(road);
      if (road.level) return;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i];
        const [bx, bz] = pts[i + 1];
        const segment = { road, ax, az, bx, bz };
        for (const key of cells(Math.min(ax, bx) - road.width, Math.min(az, bz) - road.width, Math.max(ax, bx) + road.width, Math.max(az, bz) + road.width)) {
          let list = this.segments.get(key);
          if (!list) this.segments.set(key, (list = []));
          list.push(segment);
        }
      }
      raw.forEach(([x, z], i) => {
        const key = `${Math.round(x)},${Math.round(z)}`;
        let node = nodes.get(key);
        if (!node) nodes.set(key, (node = { x, z, arms: [] }));
        for (const j of [i - 1, i + 1]) {
          if (j < 0 || j >= raw.length) continue;
          const dx = raw[j][0] - x;
          const dz = raw[j][1] - z;
          const len = Math.hypot(dx, dz) || 1;
          node.arms.push({ dx: dx / len, dz: dz / len, width: road.width, road });
        }
      });
    });
    for (const node of nodes.values()) {
      if (node.arms.length < 3) continue;
      const radius = Math.max(...node.arms.map((a) => a.width)) / 2 + 1;
      const junction = { x: node.x, z: node.z, radius, arms: node.arms };
      for (const key of cells(node.x - radius - 4, node.z - radius - 4, node.x + radius + 4, node.z + radius + 4)) {
        // One junction per cell is enough to keep markings and kerbs clear.
        if (!this.junctions.has(key)) this.junctions.set(key, junction);
      }
    }
  }

  /** True when (x, z) lies on some street other than `except`. */
  onRoad(x: number, z: number, margin = 0, except?: Road): boolean {
    for (const s of this.segments.get(cellKey(Math.floor(x / HASH), Math.floor(z / HASH))) ?? []) {
      if (s.road === except) continue;
      if (segmentDistance(x, z, s) < s.road.width / 2 + margin) return true;
    }
    return false;
  }

  /** The closest street within about `reach` metres. */
  nearestRoad(x: number, z: number, reach = 30): RoadHit | undefined {
    let best: Segment | undefined;
    let bd = reach;
    for (let cx = Math.floor((x - reach) / HASH); cx <= Math.floor((x + reach) / HASH); cx++) {
      for (let cz = Math.floor((z - reach) / HASH); cz <= Math.floor((z + reach) / HASH); cz++) {
        for (const s of this.segments.get(cellKey(cx, cz)) ?? []) {
          const d = segmentDistance(x, z, s);
          if (d < bd) {
            bd = d;
            best = s;
          }
        }
      }
    }
    if (!best) return undefined;
    const dx = best.bx - best.ax;
    const dz = best.bz - best.az;
    const len = Math.hypot(dx, dz) || 1;
    const t = Math.max(0, Math.min(1, ((x - best.ax) * dx + (z - best.az) * dz) / (len * len)));
    return { road: best.road, x: best.ax + dx * t, z: best.az + dz * t, distance: bd, dx: dx / len, dz: dz / len };
  }

  private nearJunction(x: number, z: number, margin = 0): Junction | undefined {
    const j = this.junctions.get(cellKey(Math.floor(x / HASH), Math.floor(z / HASH)));
    return j && Math.hypot(j.x - x, j.z - z) < j.radius + margin ? j : undefined;
  }

  /** Geometry for one street, `near` adding kerbs, crossings and furniture. */
  build(road: Road, sinks: StreetSinks, near: boolean, seed: number): void {
    const p = road.points;
    const n = p.length / 3;
    const rnd = seeded(seed);
    const side: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 3;
      const b = Math.min(n - 1, i + 1) * 3;
      const dx = p[b] - p[a];
      const dz = p[b + 2] - p[a + 2];
      const len = Math.hypot(dx, dz) || 1;
      side.push([-dz / len, dx / len]);
    }
    const half = road.width / 2;
    const at = (k: number, lateral: number, lift = 0): P => [p[k * 3] + side[k][0] * lateral, p[k * 3 + 1] + lift, p[k * 3 + 2] + side[k][1] * lateral];
    const median = !road.oneway && road.c <= 2 && road.width >= 9 && !road.level;
    let dist = 0;
    let nextLamp = 8 + rnd() * 20;
    let nextPole = rnd() * 20;
    let lampSide = rnd() < 0.5 ? -1 : 1;
    const poleSide = rnd() < 0.5 ? -1 : 1;
    let lastPole: P | undefined;
    let poleCount = 0;
    for (let i = 0; i + 1 < n; i++) {
      const len = Math.hypot(p[i * 3 + 3] - p[i * 3], p[i * 3 + 5] - p[i * 3 + 2]);
      const lerp = (lateral: number, t: number, lift: number): P => {
        const a = at(i, lateral, lift);
        const b = at(i + 1, lateral, lift);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      };
      paveQuad(sinks.asphalt, at(i, -half), at(i, half), at(i + 1, half), at(i + 1, -half), 0, road.width / 4, dist / 4, (dist + len) / 4);
      const mx = (p[i * 3] + p[i * 3 + 3]) / 2;
      const mz = (p[i * 3 + 2] + p[i * 3 + 5]) / 2;
      const junction = !road.level && this.nearJunction(mx, mz, 3);
      if (!junction && road.c <= 4) this.markings(road, sinks.paint, lerp, dist, len, median);
      if (median && !junction) this.median(sinks, lerp, dist, len, near, rnd);
      if (road.c <= 3 && !road.level) this.footpaths(road, sinks, at, i, half, dist, len, near);
      if (road.level && p[i * 3 + 1] - this.ground(p[i * 3], p[i * 3 + 2]) > 1.5) this.deck(sinks.paint, at, i, half, dist, len, road);
      if (near && !road.level) {
        while (road.c <= 3 && nextLamp < dist + len) {
          const t = (nextLamp - dist) / len;
          const q = lerp(lampSide * (half + 0.55), t, 0);
          const nx = side[i][0] * -lampSide;
          const nz = side[i][1] * -lampSide;
          if (!this.onRoad(q[0], q[2], 0.2, road)) {
            sinks.lamps.push([q[0], q[1] - 0.05, q[2], Math.atan2(-nz, nx)]);
            sinks.pools.push(q[0] + nx * 1.7, q[1] + 0.06, q[2] + nz * 1.7, 8);
          }
          nextLamp += 34;
          lampSide = -lampSide;
        }
        while (road.c >= 4 && nextPole < dist + len) {
          const t = (nextPole - dist) / len;
          const q = lerp(poleSide * (half + 0.5), t, 0);
          if (!this.onRoad(q[0], q[2], 0.2, road)) {
            sinks.poles.push([q[0], q[1] - 0.1, q[2], Math.atan2(-side[i][1], side[i][0])]);
            // Residential streets hang their lamps on every other power pole.
            if (++poleCount % 2) sinks.pools.push(q[0] - side[i][0] * poleSide * 2, q[1] + 0.05, q[2] - side[i][1] * poleSide * 2, 5.5);
            if (lastPole && Math.hypot(q[0] - lastPole[0], q[2] - lastPole[2]) < 45) this.string(sinks.wires, lastPole, q, side[i]);
            lastPole = q;
          } else lastPole = undefined;
          nextPole += 27;
        }
      }
      dist += len;
    }
    if (near && !road.level && road.c <= 3) this.crossings(road, sinks.paint, at, n, sinks.signals);
  }

  private markings(road: Road, paint: Builder, lerp: (lateral: number, t: number, lift: number) => P, dist: number, len: number, median: boolean): void {
    const half = road.width / 2;
    const stripe = (lateral: number, width: number, from: number, to: number) => {
      const a = lerp(lateral - width / 2, from, 0.02);
      const b = lerp(lateral + width / 2, from, 0.02);
      const c = lerp(lateral + width / 2, to, 0.02);
      const d = lerp(lateral - width / 2, to, 0.02);
      paint.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    };
    const dashes = (lateral: number, on: number, off: number) => {
      const period = on + off;
      for (let s = Math.floor(dist / period) * period; s < dist + len; s += period) {
        const from = Math.max(0, (s - dist) / len);
        const to = Math.min(1, (s + on - dist) / len);
        if (to > from) stripe(lateral, 0.14, from, to);
      }
    };
    paint.paint(0xe9e7df, MATTE);
    if (road.c <= 3) for (const s of [-1, 1]) stripe(s * (half - 0.35), 0.12, 0, 1);
    if (road.oneway) {
      const lanes = Math.max(1, Math.round(road.width / 3.3));
      for (let k = 1; k < lanes; k++) dashes(-half + (road.width * k) / lanes, 3, 5);
      return;
    }
    if (road.width >= 11) for (const s of [-1, 1]) dashes(s * (half / 2 + 0.2), 3, 5);
    if (median) return;
    if (road.c <= 3) {
      paint.paint(0xe5b51d, MATTE);
      for (const s of [-0.13, 0.13]) stripe(s, 0.12, 0, 1);
    } else dashes(0, 2.5, 4);
  }

  /** Kerbed central strip with the black and yellow paint typical of Indian roads. */
  private median(sinks: StreetSinks, lerp: (lateral: number, t: number, lift: number) => P, dist: number, len: number, near: boolean, rnd: () => number): void {
    const paint = sinks.paint;
    const pieces = near ? Math.max(1, Math.round(len / 1.2)) : 1;
    for (let k = 0; k < pieces; k++) {
      const t0 = k / pieces;
      const t1 = (k + 1) / pieces;
      paint.paint(near && Math.floor((dist + len * t0) / 1.2) % 2 ? 0x1d1d1d : 0xe8b81a, SATIN);
      for (const s of [-1, 1]) {
        const a = lerp(s * 0.42, t0, 0);
        const b = lerp(s * 0.42, t1, 0);
        const c = lerp(s * 0.34, t1, 0.32);
        const d = lerp(s * 0.34, t0, 0.32);
        // Each side face looks away from the median's centre.
        if (s > 0) paint.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
        else paint.quad(b[0], b[1], b[2], a[0], a[1], a[2], d[0], d[1], d[2], c[0], c[1], c[2]);
      }
    }
    paint.paint(0x6d6a50, MATTE);
    const a = lerp(-0.34, 0, 0.32);
    const b = lerp(0.34, 0, 0.32);
    const c = lerp(0.34, 1, 0.32);
    const d = lerp(-0.34, 1, 0.32);
    paint.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    if (near && rnd() < 0.3) {
      const q = lerp(0, rnd(), 0.3);
      sinks.shrubs.push(q);
    }
  }

  private footpaths(road: Road, sinks: StreetSinks, at: (k: number, lateral: number, lift?: number) => P, i: number, half: number, dist: number, len: number, near: boolean): void {
    for (const s of [-1, 1]) {
      const centre = at(i, s * (half + 1.1));
      const next = at(i + 1, s * (half + 1.1));
      // Leave gaps where side streets join.
      if (this.onRoad((centre[0] + next[0]) / 2, (centre[2] + next[2]) / 2, 0.6, road)) continue;
      paveQuad(sinks.paving, at(i, s * half, 0.18), at(i, s * (half + 2.2), 0.18), at(i + 1, s * (half + 2.2), 0.18), at(i + 1, s * half, 0.18), 0, 1, dist / 2.5, (dist + len) / 2.5);
      const pieces = near ? Math.max(1, Math.round(len / 2)) : 1;
      for (let k = 0; k < pieces; k++) {
        const t0 = k / pieces;
        const t1 = (k + 1) / pieces;
        const a = at(i, s * half);
        const b = at(i + 1, s * half);
        const x0 = a[0] + (b[0] - a[0]) * t0;
        const z0 = a[2] + (b[2] - a[2]) * t0;
        const x1 = a[0] + (b[0] - a[0]) * t1;
        const z1 = a[2] + (b[2] - a[2]) * t1;
        const y0 = a[1] + (b[1] - a[1]) * t0;
        const y1 = a[1] + (b[1] - a[1]) * t1;
        sinks.paint.paint(near && Math.floor(dist / 2 + k) % 2 ? 0x2a2a2a : 0xd8d6cf, MATTE);
        // Kerb faces look towards the carriageway.
        if (s > 0) sinks.paint.quad(x1, y1, z1, x0, y0, z0, x0, y0 + 0.2, z0, x1, y1 + 0.2, z1);
        else sinks.paint.quad(x0, y0, z0, x1, y1, z1, x1, y1 + 0.2, z1, x0, y0 + 0.2, z0);
      }
    }
  }

  /** Flyover slab, parapets and its piers. */
  private deck(paint: Builder, at: (k: number, lateral: number, lift?: number) => P, i: number, half: number, dist: number, len: number, road: Road): void {
    paint.paint(0xbdb8ac, MATTE);
    for (const s of [-1, 1]) {
      const a = at(i, s * half, -0.7);
      const b = at(i + 1, s * half, -0.7);
      const c = at(i + 1, s * half, 0.85);
      const d = at(i, s * half, 0.85);
      // Outer face of the parapet and its inner face.
      const [p, q, r, t] = s > 0 ? [a, b, c, d] : [b, a, d, c];
      paint.quad(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2], t[0], t[1], t[2]);
      paint.quad(q[0], q[1], q[2], p[0], p[1], p[2], t[0], t[1], t[2], r[0], r[1], r[2]);
    }
    const a = at(i, half, -0.7);
    const b = at(i, -half, -0.7);
    const c = at(i + 1, -half, -0.7);
    const d = at(i + 1, half, -0.7);
    paint.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    if (Math.floor(dist / 30) !== Math.floor((dist + len) / 30)) {
      const x = road.points[i * 3];
      const z = road.points[i * 3 + 2];
      const g = this.ground(x, z);
      const top = road.points[i * 3 + 1] - 0.7;
      if (top - g > 2) paint.paint(0xa9a49a, MATTE).cylinder(x, g, z, 0.75, 0.75, top - g, 8, false);
    }
  }

  private string(wires: number[], a: P, b: P, side: [number, number]): void {
    for (const [offset, height] of [[-0.7, 8.66], [0, 8.66], [0.7, 8.66], [0.45, 7.96]]) {
      let px = a[0] + side[0] * offset;
      let py = a[1] + height;
      let pz = a[2] + side[1] * offset;
      for (let k = 1; k <= 3; k++) {
        const t = k / 3;
        const x = a[0] + (b[0] - a[0]) * t + side[0] * offset;
        const y = a[1] + (b[1] - a[1]) * t + height - 0.45 * 4 * t * (1 - t);
        const z = a[2] + (b[2] - a[2]) * t + side[1] * offset;
        wires.push(px, py, pz, x, y, z);
        [px, py, pz] = [x, y, z];
      }
    }
  }

  /** Zebra crossings just short of junctions. */
  private crossings(road: Road, paint: Builder, at: (k: number, lateral: number, lift?: number) => P, n: number, signals: StreetSinks['signals']): void {
    paint.paint(0xf2f0ea, MATTE);
    const half = road.width / 2;
    for (const [k, step] of [[0, 1], [n - 1, -1]] as const) {
      const start = at(k, 0);
      const junction = this.nearJunction(start[0], start[2], 2);
      if (!junction || n < 3) continue;
      let i = k;
      let travelled = 0;
      while (i + step >= 0 && i + step < n && travelled < junction.radius + 1) {
        const a = at(i, 0);
        const b = at(i + step, 0);
        travelled += Math.hypot(b[0] - a[0], b[2] - a[2]);
        i += step;
      }
      const j = i + step;
      if (j < 0 || j >= n) continue;
      const a = at(i, 0, 0.025);
      const b = at(j, 0, 0.025);
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dz) || 1;
      const ux = dx / len;
      const uz = dz / len;
      for (let lateral = -half + 0.6; lateral < half - 0.4; lateral += 1.0) {
        const ox = -uz * lateral;
        const oz = ux * lateral;
        const w = 0.25;
        const x0 = a[0] + ox;
        const z0 = a[2] + oz;
        const x1 = x0 + ux * 2.8;
        const z1 = z0 + uz * 2.8;
        paint.quad(x0 + uz * w, a[1], z0 - ux * w, x0 - uz * w, a[1], z0 + ux * w, x1 - uz * w, b[1], z1 + ux * w, x1 + uz * w, b[1], z1 - ux * w);
      }
      // A signal on the left of the approaching traffic, facing it.
      const out = half + 0.5;
      signals.push([a[0] - uz * out, a[1], a[2] + ux * out, Math.atan2(ux, uz)]);
    }
  }
}

function* cells(minX: number, minZ: number, maxX: number, maxZ: number): Generator<number> {
  for (let x = Math.floor(minX / HASH); x <= Math.floor(maxX / HASH); x++) for (let z = Math.floor(minZ / HASH); z <= Math.floor(maxZ / HASH); z++) yield cellKey(x, z);
}

function segmentDistance(x: number, z: number, s: Segment): number {
  const dx = s.bx - s.ax;
  const dz = s.bz - s.az;
  const len2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / len2));
  return Math.hypot(x - s.ax - dx * t, z - s.az - dz * t);
}
