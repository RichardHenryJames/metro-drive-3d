/**
 * Indian buildings from footprint rings: facade bays per floor, shop fronts with local
 * signboards, sunshades, balconies, parapets and rooftop clutter. Detail falls off with
 * distance from the line.
 */
import * as THREE from 'three';
import { Builder, MATTE, METAL, NIGHT_GLOW, SATIN } from './batch';
import { LAYER } from './facades';
import { seeded, SIGN_COLUMNS, SIGN_ROWS } from './textures';
import type { CityStyle } from './styles';

export interface Plot {
  /** Outline as x, z pairs with positive shoelace area. */
  ring: number[];
  h: number;
  /** 0 home, 1 commercial, 2 shed. */
  type: number;
  x: number;
  z: number;
  seed: number;
}

export interface Site {
  ground: number;
  /** 0 near (full detail), 1 middle, 2 far. */
  lod: 0 | 1 | 2;
  /** Unit vector towards the street the building faces. */
  fx: number;
  fz: number;
  /** Unit vector towards the line. */
  lx: number;
  lz: number;
}

const GROUND_FLOOR = 3.3;
const FLOOR = 3.1;
const BAY = 3.2;
const TRIMS = [0xf4f1e8, 0xe8e2d2, 0x8a6a4f, 0x5b6b72, 0xd9cfc0];
const AWNINGS = [0x2e6da4, 0xc0392b, 0x2e7d4f, 0xe08a1e, 0x6b4c8a, 0x8a8f94];
const CLOTHES = [0xc0392b, 0xf1c40f, 0x2e86c1, 0xecf0f1, 0x8e44ad, 0x27ae60, 0xe67e22, 0xf5b7c5];
const TANKS = [0x151515, 0x151515, 0x151515, 0xf2f2ee, 0xd8b22a];

/** Walls sampling the facade array. */
export class FacadeBuilder {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly uv: number[] = [];
  private readonly facade: number[] = [];
  private readonly paint: number[] = [];
  private readonly index: number[] = [];

  /** Wall from (ax, az) to (bx, bz) between y0 and y1; `b` is on the viewer's left. */
  wall(ax: number, az: number, bx: number, bz: number, y0: number, y1: number, u: number, v: number, layer: number, seed: number, colour: number, shade = 1): void {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz) || 1;
    const nx = dz / len;
    const nz = -dx / len;
    const base = this.position.length / 3;
    this.position.push(bx, y0, bz, ax, y0, az, ax, y1, az, bx, y1, bz);
    for (let k = 0; k < 4; k++) {
      this.normal.push(nx, 0, nz);
      this.facade.push(layer, seed);
      const dim = k < 2 ? shade : 1;
      this.paint.push(((colour >> 16) & 255) * dim, ((colour >> 8) & 255) * dim, (colour & 255) * dim);
    }
    this.uv.push(0, 0, u, 0, u, v, 0, v);
    this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  mesh(material: THREE.Material, castShadow: boolean): THREE.Mesh | null {
    if (!this.index.length) return null;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute('fuv', new THREE.Float32BufferAttribute(this.uv, 2));
    geometry.setAttribute('facade', new THREE.Float32BufferAttribute(this.facade, 2));
    geometry.setAttribute('paint', new THREE.BufferAttribute(Uint8Array.from(this.paint), 3, true));
    geometry.setIndex(this.index);
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    return mesh;
  }
}

/** Shop boards sampling the sign atlas. */
export class SignBuilder {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly uv: number[] = [];
  private readonly index: number[] = [];

  /** Board of width w centred at (x, z) facing (nx, nz). */
  add(x: number, z: number, nx: number, nz: number, w: number, y0: number, y1: number, cell: number): void {
    // The viewer's right is (nz, -nx).
    const tx = (nz * w) / 2;
    const tz = (-nx * w) / 2;
    const u0 = (cell % SIGN_COLUMNS) / SIGN_COLUMNS;
    const v0 = 1 - (Math.floor(cell / SIGN_COLUMNS) + 1) / SIGN_ROWS;
    const u1 = u0 + 1 / SIGN_COLUMNS;
    const v1 = v0 + 1 / SIGN_ROWS;
    const base = this.position.length / 3;
    this.position.push(x - tx, y0, z - tz, x + tx, y0, z + tz, x + tx, y1, z + tz, x - tx, y1, z - tz);
    for (let k = 0; k < 4; k++) this.normal.push(nx, 0, nz);
    this.uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  mesh(material: THREE.Material): THREE.Mesh | null {
    if (!this.index.length) return null;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geometry.setIndex(this.index);
    geometry.computeBoundingSphere();
    return new THREE.Mesh(geometry, material);
  }
}

export interface Sinks {
  walls: FacadeBuilder;
  detail: Builder;
  signs: SignBuilder;
}

interface Edge {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  len: number;
  nx: number;
  nz: number;
  /** Faces the street. */
  front: boolean;
  /** Faces the street or the line, so it gets the full facade. */
  seen: boolean;
}

export function ringArea(ring: number[]): number {
  let area = 0;
  for (let i = 0; i < ring.length; i += 2) {
    const j = (i + 2) % ring.length;
    area += ring[i] * ring[j + 1] - ring[j] * ring[i + 1];
  }
  return area / 2;
}

export function inside(ring: number[], x: number, z: number): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const zi = ring[i + 1];
    const zj = ring[j + 1];
    if (zi > z !== zj > z && x < ((ring[j] - ring[i]) * (z - zi)) / (zj - zi) + ring[i]) hit = !hit;
  }
  return hit;
}

const pick = <T>(list: T[], r: number): T => list[Math.min(list.length - 1, Math.floor(r * list.length))];

export class Architect {
  private readonly style: CityStyle;

  constructor(style: CityStyle) {
    this.style = style;
  }

  build(plot: Plot, site: Site, out: Sinks): void {
    const rnd = seeded(plot.seed);
    const style = this.style;
    const ring = plot.ring;
    const edges: Edge[] = [];
    for (let i = 0; i < ring.length; i += 2) {
      const j = (i + 2) % ring.length;
      const [ax, az, bx, bz] = [ring[i], ring[i + 1], ring[j], ring[j + 1]];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.3) continue;
      const nx = (bz - az) / len;
      const nz = -(bx - ax) / len;
      const front = nx * site.fx + nz * site.fz > 0.55;
      edges.push({ ax, az, bx, bz, len, nx, nz, front, seen: front || nx * site.lx + nz * site.lz > 0.55 });
    }
    if (edges.length < 3) return;
    const y = site.ground - 0.2;
    const type = plot.type === 1 || plot.type === 2 ? plot.type : 0;
    const tall = plot.h > 24;
    const paint = pick(type === 1 || tall ? style.commercial : style.homes, rnd());
    const seed = Math.floor(rnd() * 97);
    let upper: number;
    if (type === 2) upper = LAYER.metal;
    else if (tall) upper = rnd() < 0.55 ? LAYER.curtain : LAYER.tower;
    else if (type === 1) upper = pick([LAYER.ribbon, LAYER.curtain, LAYER.office, LAYER.ribbon], rnd());
    else upper = LAYER[pick(style.homeLayers, rnd())];

    const groundHeight = plot.h < 5 ? Math.max(2.8, plot.h) : GROUND_FLOOR;
    const floors = plot.h < 5 ? 0 : Math.max(1, Math.round((plot.h - GROUND_FLOOR) / FLOOR));
    const top = y + groundHeight + floors * FLOOR;
    const shops = type === 1 || (type === 0 && rnd() < (tall ? 0.6 : 0.34));
    const sideLayer = type === 0 && !tall && rnd() < 0.55 ? (rnd() < 0.5 ? LAYER.wall : LAYER.pair) : upper;

    if (site.lod === 2) {
      for (const e of edges) {
        const bays = Math.max(1, Math.round(e.len / BAY));
        out.walls.wall(e.ax, e.az, e.bx, e.bz, y, top, bays, Math.max(1, Math.round((top - y) / FLOOR)), e.len < 2 ? LAYER.wall : upper, seed, paint);
      }
      this.roof(plot, edges, top, rnd, out.detail, paint, false);
      return;
    }

    let entry = false;
    for (const e of edges) {
      const bays = Math.max(1, Math.round(e.len / BAY));
      let layer = e.len < 2.2 ? LAYER.wall : e.seen ? upper : sideLayer;
      let ground: number = e.len < 2.2 ? LAYER.wall : layer === LAYER.metal ? LAYER.metal : LAYER.window;
      if (shops && e.front && e.len >= 2.2) ground = rnd() < 0.55 ? LAYER.shutter : LAYER.storefront;
      else if (e.seen && !entry && e.len >= 2.5 && type !== 2) {
        ground = LAYER.entry;
        entry = true;
      } else if (tall || type === 1) ground = LAYER.storefront;
      out.walls.wall(e.ax, e.az, e.bx, e.bz, y, y + groundHeight, bays, 1, ground, seed, paint, 0.62);
      if (floors) out.walls.wall(e.ax, e.az, e.bx, e.bz, y + groundHeight, top, bays, floors, layer, seed, paint);
      if (e.front && (ground === LAYER.shutter || ground === LAYER.storefront) && e.len >= 2.6) this.shopFront(e, y, rnd, out);
      if (site.lod === 0 && floors && type === 0 && !tall && e.len >= 2.6) this.facadeRelief(e, y + groundHeight, floors, paint, rnd, out.detail);
      else if (site.lod === 0 && floors && e.seen && type === 1 && !tall) {
        for (let f = 1; f <= floors; f++) this.slab(out.detail, e, y + groundHeight + f * FLOOR - 0.12, 0.3, 0.14, 0xd8d4ca);
      }
    }
    this.roof(plot, edges, top, rnd, out.detail, paint, true, site.lod === 0);
    if (site.lod === 0 && type === 0 && !tall) this.acUnits(edges, y + groundHeight, floors, rnd, out.detail);
  }

  /** Slab projecting from a wall by `depth`, along the whole edge. */
  private slab(detail: Builder, e: Edge, y: number, depth: number, thick: number, colour: number, inset = 0.1): void {
    const cx = (e.ax + e.bx) / 2 + (e.nx * depth) / 2;
    const cz = (e.az + e.bz) / 2 + (e.nz * depth) / 2;
    const yaw = Math.atan2(-(e.bz - e.az), e.bx - e.ax);
    detail.paint(colour, MATTE).box(cx, y, cz, e.len - inset * 2, thick, depth, yaw, 'ends');
  }

  /** Chajja sunshades over the windows and a few balconies. */
  private facadeRelief(e: Edge, base: number, floors: number, paint: number, rnd: () => number, detail: Builder): void {
    const balconies = e.seen && rnd() < 0.55;
    const chajja = !balconies && rnd() < (e.seen ? 0.8 : 0.3);
    const trim = pick(TRIMS, rnd());
    const yaw = Math.atan2(-(e.bz - e.az), e.bx - e.ax);
    for (let f = 0; f < floors; f++) {
      const floor = base + f * FLOOR;
      if (chajja) this.slab(detail, e, floor + 2.42, 0.45, 0.09, trim);
      if (balconies && rnd() < 0.75) {
        const width = Math.min(e.len - 0.6, rnd() < 0.5 ? e.len - 0.6 : 2.6);
        const along = (rnd() - 0.5) * Math.max(0, e.len - width - 0.6);
        const ux = (e.bx - e.ax) / e.len;
        const uz = (e.bz - e.az) / e.len;
        const cx = (e.ax + e.bx) / 2 + ux * along;
        const cz = (e.az + e.bz) / 2 + uz * along;
        const depth = 0.85;
        detail.paint(trim, MATTE).box(cx + e.nx * (depth / 2), floor + 0.02, cz + e.nz * (depth / 2), width, 0.14, depth, yaw, 'none');
        const railing = rnd() < 0.5 ? 0x45484d : paint;
        detail.paint(railing, SATIN).box(cx + e.nx * depth, floor + 0.55, cz + e.nz * depth, width, 0.9, 0.07, yaw);
        for (const side of [-1, 1]) {
          const px = cx + ux * side * (width / 2 - 0.035) + e.nx * (depth / 2);
          const pz = cz + uz * side * (width / 2 - 0.035) + e.nz * (depth / 2);
          detail.box(px, floor + 0.55, pz, 0.07, 0.9, depth - 0.07, yaw);
        }
        if (rnd() < 0.35) this.laundry(detail, cx + e.nx * (depth + 0.05), floor + 0.95, cz + e.nz * (depth + 0.05), ux, uz, width, rnd);
      }
    }
  }

  private laundry(detail: Builder, x: number, y: number, z: number, ux: number, uz: number, width: number, rnd: () => number): void {
    for (let k = 0; k < 3; k++) {
      const at = (k - 1) * Math.min(0.55, width / 3.5);
      const h = 0.3 + rnd() * 0.45;
      const half = 0.14 + rnd() * 0.08;
      const px = x + ux * at;
      const pz = z + uz * at;
      detail.paint(pick(CLOTHES, rnd()), MATTE);
      // Both windings, so the cloth shows from either side.
      detail.quad(px - ux * half, y - h, pz - uz * half, px + ux * half, y - h, pz + uz * half, px + ux * half, y, pz + uz * half, px - ux * half, y, pz - uz * half);
      detail.quad(px + ux * half, y - h, pz + uz * half, px - ux * half, y - h, pz - uz * half, px - ux * half, y, pz - uz * half, px + ux * half, y, pz + uz * half);
    }
  }

  private shopFront(e: Edge, y: number, rnd: () => number, out: Sinks): void {
    const width = Math.min(e.len - 0.3, 6.5);
    const x = (e.ax + e.bx) / 2 + e.nx * 0.12;
    const z = (e.az + e.bz) / 2 + e.nz * 0.12;
    out.signs.add(x, z, e.nx, e.nz, width, y + 2.62, y + 3.42, Math.floor(rnd() * SIGN_COLUMNS * SIGN_ROWS));
    if (rnd() < 0.45) {
      const colour = pick(AWNINGS, rnd());
      const tx = (e.nz * width) / 2;
      const tz = (-e.nx * width) / 2;
      const ox = e.nx * 1.0;
      const oz = e.nz * 1.0;
      out.detail.paint(colour, SATIN).quad(x - tx + ox, y + 2.2, z - tz + oz, x + tx + ox, y + 2.2, z + tz + oz, x + tx, y + 2.6, z + tz, x - tx, y + 2.6, z - tz);
      out.detail.quad(x + tx + ox, y + 2.2, z + tz + oz, x - tx + ox, y + 2.2, z - tz + oz, x - tx, y + 2.6, z - tz, x + tx, y + 2.6, z + tz);
    }
  }

  private acUnits(edges: Edge[], base: number, floors: number, rnd: () => number, detail: Builder): void {
    if (!floors || rnd() > 0.5) return;
    detail.paint(0xe6e6e2, SATIN);
    for (let k = 0; k < 3; k++) {
      const e = pick(edges, rnd());
      if (e.len < 2 || e.front) continue;
      const t = 0.2 + rnd() * 0.6;
      const x = e.ax + (e.bx - e.ax) * t + e.nx * 0.2;
      const z = e.az + (e.bz - e.az) * t + e.nz * 0.2;
      detail.box(x, base + Math.floor(rnd() * floors) * FLOOR + 0.5, z, 0.75, 0.55, 0.32, Math.atan2(-(e.bz - e.az), e.bx - e.ax), 'none');
    }
  }

  private roof(plot: Plot, edges: Edge[], top: number, rnd: () => number, detail: Builder, paint: number, parapet: boolean, full = false): void {
    const style = this.style;
    const ring = plot.ring;
    const small = plot.h < 12 && ring.length === 8 && plot.type !== 1;
    if (small && rnd() < style.tiled) {
      this.hipRoof(ring, top, detail, rnd() < 0.75 ? 0xa4452f : 0x8b5a3c);
      return;
    }
    const roof = plot.type === 2 ? (rnd() < 0.5 ? 0x4a7fb5 : 0x8f969c) : pick(style.roofs, rnd());
    const contour: THREE.Vector2[] = [];
    for (let i = 0; i < ring.length; i += 2) contour.push(new THREE.Vector2(ring[i], ring[i + 1]));
    detail.paint(roof, plot.type === 2 ? SATIN : MATTE);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(contour, [])) {
      const [p, q, r] = [contour[a], contour[b], contour[c]];
      // Wind each triangle to face up.
      const up = (q.y - p.y) * (r.x - p.x) - (q.x - p.x) * (r.y - p.y) > 0;
      const [s, t] = up ? [q, r] : [r, q];
      detail.triangle(p.x, top, p.y, s.x, top, s.y, t.x, top, t.y);
    }
    if (!parapet || plot.type === 2) return;
    const ph = 0.55 + rnd() * 0.55;
    const w = 0.18;
    detail.paint(paint, MATTE);
    for (const e of edges) {
      detail.quad(e.bx, top, e.bz, e.ax, top, e.az, e.ax, top + ph, e.az, e.bx, top + ph, e.bz);
      const ix = -e.nx * w;
      const iz = -e.nz * w;
      detail.quad(e.ax + ix, top, e.az + iz, e.bx + ix, top, e.bz + iz, e.bx + ix, top + ph, e.bz + iz, e.ax + ix, top + ph, e.az + iz);
      if (full) detail.quad(e.ax, top + ph, e.az, e.ax + ix, top + ph, e.az + iz, e.bx + ix, top + ph, e.bz + iz, e.bx, top + ph, e.bz);
    }
    this.rooftop(plot, top, rnd, detail, paint, full);
  }

  private hipRoof(ring: number[], y: number, detail: Builder, colour: number): void {
    const p = [0, 2, 4, 6].map((i) => [ring[i], ring[i + 1]] as const);
    const first = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
    const second = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
    // Rotate so that p0→p1 is a long side.
    const q = first >= second ? p : [p[1], p[2], p[3], p[0]];
    const long = Math.max(first, second);
    const short = Math.min(first, second);
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4;
    const cz = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    const over = (pt: readonly [number, number]) => [cx + (pt[0] - cx) * 1.08, cz + (pt[1] - cz) * 1.08] as const;
    const [a, b, c, d] = q.map(over);
    const ux = (q[1][0] - q[0][0]) / (Math.max(first, second) || 1);
    const uz = (q[1][1] - q[0][1]) / (Math.max(first, second) || 1);
    const half = Math.max(0, (long - short) / 2);
    const rise = short * 0.28;
    const r0 = [cx - ux * half, cz - uz * half] as const;
    const r1 = [cx + ux * half, cz + uz * half] as const;
    const top = y + rise;
    detail.paint(colour, MATTE);
    // Long slopes (a→b and c→d) and the two hipped ends.
    detail.quad(b[0], y, b[1], a[0], y, a[1], r0[0], top, r0[1], r1[0], top, r1[1]);
    detail.quad(d[0], y, d[1], c[0], y, c[1], r1[0], top, r1[1], r0[0], top, r0[1]);
    detail.triangle(c[0], y, c[1], b[0], y, b[1], r1[0], top, r1[1]);
    detail.triangle(a[0], y, a[1], d[0], y, d[1], r0[0], top, r0[1]);
  }

  /** Big roofs carry chillers, tanks, skylights and rows of solar panels. */
  private plant(ring: number[], top: number, rnd: () => number, detail: Builder, yaw: number, count: number): void {
    let minX = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < ring.length; i += 2) {
      minX = Math.min(minX, ring[i]);
      maxX = Math.max(maxX, ring[i]);
      minZ = Math.min(minZ, ring[i + 1]);
      maxZ = Math.max(maxZ, ring[i + 1]);
    }
    const c = Math.cos(yaw);
    const s = -Math.sin(yaw);
    for (let k = 0; k < count; k++) {
      const x = minX + rnd() * (maxX - minX);
      const z = minZ + rnd() * (maxZ - minZ);
      const kind = rnd();
      // Keep clear of the parapet.
      if (![[2, 0], [-2, 0], [0, 2], [0, -2]].every(([dx, dz]) => inside(ring, x + dx, z + dz))) continue;
      if (kind < 0.35) detail.paint(0xb9bdc0, SATIN).box(x, top + 0.5, z, 1.4 + rnd() * 1.2, 1, 1.2, yaw, 'none');
      else if (kind < 0.55) detail.paint(pick(TANKS, rnd()), SATIN).cylinder(x, top, z, 0.8, 0.8, 1.3, 8);
      else if (kind < 0.75) detail.paint(0x4a6172, [0.15, 0.4, 0, 0]).box(x, top + 0.2, z, 3.2, 0.4, 1.6, yaw, 'none');
      else {
        for (let row = -1; row <= 1; row++) {
          const px = x - s * row * 1.3;
          const pz = z + c * row * 1.3;
          detail.paint(0x1e3552, [0.2, 0.6, 0, 0]).quad(
            px - c * 1.5 - s * 0.45, top + 0.25, pz - s * 1.5 + c * 0.45,
            px + c * 1.5 - s * 0.45, top + 0.25, pz + s * 1.5 + c * 0.45,
            px + c * 1.5 + s * 0.45, top + 0.75, pz + s * 1.5 - c * 0.45,
            px - c * 1.5 + s * 0.45, top + 0.75, pz - s * 1.5 - c * 0.45,
          );
        }
      }
    }
  }

  /** Stair rooms, water tanks, solar heaters, dishes and plant. */
  private rooftop(plot: Plot, top: number, rnd: () => number, detail: Builder, paint: number, full: boolean): void {
    const ring = plot.ring;
    const corners = ring.length / 2;
    let radius = Infinity;
    for (let i = 0; i < ring.length; i += 2) radius = Math.min(radius, Math.hypot(ring[i] - plot.x, ring[i + 1] - plot.z));
    if (radius < 2.2) return;
    const spot = (reach: number): [number, number] => {
      const k = Math.floor(rnd() * corners) * 2;
      return [plot.x + (ring[k] - plot.x) * reach, plot.z + (ring[k + 1] - plot.z) * reach];
    };
    const yaw = Math.atan2(-(ring[3] - ring[1]), ring[2] - ring[0]);
    const area = Math.abs(ringArea(ring));
    if (area > 220) this.plant(ring, top, rnd, detail, yaw, Math.min(full ? 10 : 3, Math.floor(area / (full ? 90 : 220))));
    if (plot.type === 1 || plot.h > 24) {
      for (let k = 0; k < (full ? 3 : 1); k++) {
        const [x, z] = spot(0.25 + rnd() * 0.3);
        detail.paint(0xb9bdc0, SATIN).box(x, top + 0.55, z, 1.6 + rnd(), 1.1, 1.2, yaw);
      }
      if (plot.h > 24) detail.paint(0x55585c, METAL).box(plot.x, top + 3, plot.z, 0.18, 6, 0.18);
      return;
    }
    const [mx, mz] = spot(0.45);
    const mumty = rnd() < 0.7;
    if (mumty) {
      detail.paint(paint, MATTE).box(mx, top + 1.35, mz, 2.4, 2.7, 2.6, yaw);
      detail.paint(0x6b4a34, MATTE).box(mx, top + 2.75, mz, 2.6, 0.14, 2.8, yaw);
    }
    if (rnd() < (full ? 0.85 : 0.6)) {
      const [tx, tz] = mumty && rnd() < 0.7 ? [mx, mz] : spot(0.55);
      const base = mumty && tx === mx ? top + 2.8 : top + 0.45;
      detail.paint(0x8a867e, MATTE);
      if (base < top + 1) detail.box(tx, top + 0.22, tz, 1.1, 0.45, 1.1);
      detail.paint(pick(TANKS, rnd()), SATIN).cylinder(tx, base, tz, 0.55, 0.55, 1.05 + rnd() * 0.3, full ? 8 : 6);
    }
    if (!full) return;
    if (rnd() < 0.3) {
      // Solar water heater: tilted collectors with a drum behind.
      const [x, z] = spot(0.55);
      const c = Math.cos(yaw);
      const s = -Math.sin(yaw);
      detail.paint(0x1e3552, [0.2, 0.6, 0, 0]).quad(
        x - c * 1.1 - s * 0.7, top + 0.35, z - s * 1.1 + c * 0.7,
        x + c * 1.1 - s * 0.7, top + 0.35, z + s * 1.1 + c * 0.7,
        x + c * 1.1 + s * 0.6, top + 1.25, z + s * 1.1 - c * 0.6,
        x - c * 1.1 + s * 0.6, top + 1.25, z - s * 1.1 - c * 0.6,
      );
      detail.paint(0xdfe2e4, METAL).box(x + s * 0.75, top + 1.35, z - c * 0.75, 2.2, 0.45, 0.45, yaw, 'none');
    }
    if (rnd() < 0.25) {
      const [x, z] = spot(0.7);
      detail.paint(0x9aa0a6, METAL).box(x, top + 0.7, z, 0.07, 1.4, 0.07);
      detail.paint(0xe5e5e2, SATIN).cylinder(x, top + 1.35, z, 0.1, 0.55, 0.22, 8, false);
    }
    if (rnd() < 0.12) {
      const [x, z] = spot(0.6);
      const [x2, z2] = spot(0.6);
      detail.paint(0x777b80, METAL).box(x, top + 0.9, z, 0.06, 1.8, 0.06);
      detail.box(x2, top + 0.9, z2, 0.06, 1.8, 0.06);
      const len = Math.hypot(x2 - x, z2 - z) || 1;
      this.laundry(detail, (x + x2) / 2, top + 1.7, (z + z2) / 2, (x2 - x) / len, (z2 - z) / len, len, rnd);
    }
    if (rnd() < 0.05) {
      // Mobile network tower.
      const [x, z] = spot(0.3);
      detail.paint(0xb33a2e, METAL);
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) detail.box(x + dx * 0.7, top + 5, z + dz * 0.7, 0.09, 10, 0.09);
      for (let k = 1; k <= 4; k++) detail.paint(k % 2 ? 0xe8e8e8 : 0xb33a2e, METAL).box(x, top + k * 2.4, z, 0.8, 0.07, 0.8, 0, 'none');
      detail.paint(0xd8dadc, SATIN);
      for (const a of [0, 2.1, 4.2]) detail.box(x + Math.cos(a) * 0.55, top + 9.6, z + Math.sin(a) * 0.55, 0.18, 1.3, 0.3, -a);
    }
    if (plot.h < 14 && rnd() < 0.04) {
      // Rooftop hoarding facing the line.
      const [x, z] = [plot.x, plot.z];
      detail.paint(0x55585c, METAL).box(x - 1.8, top + 1.3, z, 0.12, 2.6, 0.12);
      detail.box(x + 1.8, top + 1.3, z, 0.12, 2.6, 0.12);
      detail.paint(pick(AWNINGS, rnd()), NIGHT_GLOW).box(x, top + 3.3, z, 5, 2.2, 0.2);
    }
  }
}
