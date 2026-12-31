/** Terrain, roads, water, buildings and street scenery, streamed in chunks beside the line. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import type { LineData, RoadData } from '../line/types';
import type { Assets, Prop } from './assets';
import { headingAt, instanced, placement } from './structures';
import { advert, seeded } from './textures';

export const CHUNK = 200;
const TILE = 100;
const CELL = 100;

export interface Nearest {
  i: number;
  s: number;
  d: number;
  ground: number;
  rail: number;
  /** Half the distance between the two tracks plus the deck margin. */
  half: number;
}

export interface Road {
  c: number;
  level: number;
  width: number;
  oneway: boolean;
  /** x, y, z triples. */
  points: Float32Array;
  length: number;
}

interface Building {
  x: number;
  z: number;
  w: number;
  d: number;
  angle: number;
  h: number;
  type: number;
}

const HOUSE_COLORS = [0xf3e3c3, 0xfaf6ec, 0xf1c9a5, 0xe9b7a6, 0xbfd7e8, 0xd9e8c2, 0xf6d776, 0xd7a57f, 0xcdbfe0, 0xf7f0d5, 0xe5e0d6, 0xbfa08a];
const OFFICE_COLORS = [0xffffff, 0xcfe4ff, 0xbfe8dc, 0xe0d6ff, 0xd8dde3];
const SHED_COLORS = [0xb8c2c9, 0x8aa9c7, 0xc9a37b, 0x9aa89a];
const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
unitBox.userData.shared = true;

export class City {
  private readonly buildings: Building[] = [];
  private readonly chunkBuildings = new Map<number, Building[]>();
  readonly chunkRoads = new Map<number, Road[]>();
  private readonly chunkWater = new Map<number, number[][]>();
  private readonly chunkParks = new Map<number, number[][]>();
  private readonly hash = new Map<string, number[]>();
  private readonly occupied = new Set<string>();
  private readonly billboardMaterials: THREE.Material[] = [];
  private readonly track: Track;
  private readonly assets: Assets;
  private readonly density: number;

  constructor(track: Track, line: LineData, assets: Assets, density: number) {
    this.track = track;
    this.assets = assets;
    this.density = density;
    for (let i = 0; i < track.count; i++) {
      const key = `${Math.floor(track.x[i] / CELL)},${Math.floor(track.z[i] / CELL)}`;
      let list = this.hash.get(key);
      if (!list) this.hash.set(key, (list = []));
      list.push(i);
    }
    const b = line.buildings;
    for (let i = 0; i < b.length; i += 7) {
      const building = { x: b[i] / 10, z: b[i + 1] / 10, w: b[i + 2] / 10, d: b[i + 3] / 10, angle: (b[i + 4] * Math.PI) / 180, h: b[i + 5] / 10, type: b[i + 6] };
      this.buildings.push(building);
      this.file(this.chunkBuildings, building.x, building.z, building);
      this.occupy(building.x, building.z, Math.hypot(building.w, building.d) / 2);
    }
    this.loadRoads(line.roads);
    this.loadPolygons(line.water, this.chunkWater);
    this.loadPolygons(line.parks, this.chunkParks);
  }

  /** Closest track sample to a point, or undefined when far from the line. */
  nearest(x: number, z: number, rings = 5): Nearest | undefined {
    const cx = Math.floor(x / CELL);
    const cz = Math.floor(z / CELL);
    let best = -1;
    let bd = Infinity;
    for (let ring = 0; ring <= rings; ring++) {
      for (let dx = -ring; dx <= ring; dx++) {
        for (let dz = -ring; dz <= ring; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
          for (const i of this.hash.get(`${cx + dx},${cz + dz}`) ?? []) {
            const d = (this.track.x[i] - x) ** 2 + (this.track.z[i] - z) ** 2;
            if (d < bd) {
              bd = d;
              best = i;
            }
          }
        }
      }
      if (best >= 0 && Math.sqrt(bd) <= ring * CELL) break;
    }
    if (best < 0) return undefined;
    const t = this.track;
    const half = Math.hypot(t.ox[best] - t.x[best], t.oz[best] - t.z[best]) / 2 + 2.35;
    return { i: best, s: best * t.step, d: Math.sqrt(bd), ground: t.ground[best], rail: t.y[best], half };
  }

  groundAt(x: number, z: number): number {
    return this.nearest(x, z)?.ground ?? 0;
  }

  private file<T>(map: Map<number, T[]>, x: number, z: number, item: T): void {
    const n = this.nearest(x, z);
    if (!n) return;
    const key = Math.floor(n.s / CHUNK);
    let list = map.get(key);
    if (!list) map.set(key, (list = []));
    list.push(item);
  }

  private occupy(x: number, z: number, radius: number): void {
    const r = Math.ceil(radius / 13);
    const cx = Math.round(x / 13);
    const cz = Math.round(z / 13);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.hypot(i, j) * 13 <= radius + 6) this.occupied.add(`${cx + i},${cz + j}`);
  }

  private loadRoads(roads: RoadData[]): void {
    const groundEnds = new Set<string>();
    for (const r of roads) {
      if (r.l) continue;
      for (const k of [0, r.p.length - 2]) groundEnds.add(`${Math.round(r.p[k] / 30)},${Math.round(r.p[k + 1] / 30)}`);
    }
    for (const r of roads) {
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
      const lift = r.c <= 2 ? 0.14 : r.c <= 4 ? 0.11 : 0.08;
      const points = new Float32Array(pts.length * 3);
      pts.forEach(([x, z], i) => {
        let h = r.l * 6.5;
        if (rampStart) h *= Math.min(1, cum[i] / 70);
        if (rampEnd) h *= Math.min(1, (length - cum[i]) / 70);
        points.set([x, this.groundAt(x, z) + lift + h, z], i * 3);
      });
      const road: Road = { c: r.c, level: r.l, width: r.w / 10, oneway: !!r.o, points, length };
      const mid = pts[Math.floor(pts.length / 2)];
      this.file(this.chunkRoads, mid[0], mid[1], road);
      for (const [x, z] of pts) this.occupy(x, z, road.width / 2 + 3);
    }
  }

  private loadPolygons(polygons: number[][], into: Map<number, number[][]>): void {
    for (const p of polygons) {
      const ring = p.map((v) => v / 10);
      let x = 0;
      let z = 0;
      for (let i = 0; i < ring.length; i += 2) {
        x += ring[i];
        z += ring[i + 1];
      }
      const n = ring.length / 2;
      this.file(into, x / n, z / n, ring);
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (let i = 0; i < ring.length; i += 2) {
        minX = Math.min(minX, ring[i]);
        maxX = Math.max(maxX, ring[i]);
        minZ = Math.min(minZ, ring[i + 1]);
        maxZ = Math.max(maxZ, ring[i + 1]);
      }
      if ((maxX - minX) * (maxZ - minZ) > 4e5) continue;
      for (let cx = Math.ceil(minX / 13); cx <= maxX / 13; cx++) {
        for (let cz = Math.ceil(minZ / 13); cz <= maxZ / 13; cz++) if (inside(ring, cx * 13, cz * 13)) this.occupied.add(`${cx},${cz}`);
      }
    }
  }

  build(chunk: number, viewRadius: number): THREE.Group {
    const group = new THREE.Group();
    this.terrain(group, chunk, viewRadius);
    this.roads(group, chunk);
    this.polygons(group, chunk);
    this.structuresAndTrees(group, chunk);
    return group;
  }

  private terrain(group: THREE.Group, chunk: number, radius: number): void {
    const t = this.track;
    const tiles = new Set<string>();
    const i0 = Math.floor((chunk * CHUNK) / t.step);
    const i1 = Math.min(t.count - 1, Math.ceil(((chunk + 1) * CHUNK) / t.step));
    const reach = Math.ceil(radius / TILE);
    for (let i = i0; i <= i1; i += 10) {
      const tx = Math.floor(t.x[i] / TILE);
      const tz = Math.floor(t.z[i] / TILE);
      for (let dx = -reach; dx <= reach; dx++) for (let dz = -reach; dz <= reach; dz++) tiles.add(`${tx + dx},${tz + dz}`);
    }
    for (const key of tiles) {
      const [tx, tz] = key.split(',').map(Number);
      const mx = (tx + 0.5) * TILE;
      const mz = (tz + 0.5) * TILE;
      const n = this.nearest(mx, mz);
      if (!n || n.d > radius || Math.floor(n.s / CHUNK) !== chunk) continue;
      group.add(this.tile(tx, tz, n));
    }
  }

  private tile(tx: number, tz: number, centre: Nearest): THREE.Mesh {
    const trench = centre.d < 90 && centre.rail - centre.ground < 1 && centre.rail - centre.ground > -8;
    const segments = trench ? 20 : centre.d < 150 ? 8 : 4;
    const geometry = new THREE.PlaneGeometry(TILE, TILE, segments, segments).rotateX(-Math.PI / 2);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const uv = geometry.attributes.uv as THREE.BufferAttribute;
    const colors = new Float32Array(position.count * 3);
    const color = new THREE.Color();
    for (let v = 0; v < position.count; v++) {
      const x = position.getX(v) + (tx + 0.5) * TILE;
      const z = position.getZ(v) + (tz + 0.5) * TILE;
      const n = this.nearest(x, z) ?? centre;
      let y = n.ground;
      // Open a cutting where a ramp dips below ground; bored tunnels stay covered.
      const depth = n.rail - n.ground;
      if (n.d < n.half + 4 && depth < 0.8 && depth > -6) y = Math.min(y, n.rail - 1.6);
      position.setXYZ(v, x, y - 0.05, z);
      uv.setXY(v, x / 7, z / 7);
      const noise =
        Math.sin(x * 0.031) * Math.cos(z * 0.047) + Math.sin((x + z) * 0.013) + 0.6 * Math.sin(x * 0.11 + Math.sin(z * 0.07)) * Math.sin(z * 0.09);
      if (n.d < n.half + 14) color.setRGB(0.78, 0.74, 0.68);
      else if (noise > 0.55) color.setRGB(0.55, 0.7, 0.42);
      else if (noise < -0.7) color.setRGB(0.72, 0.66, 0.6);
      else color.setRGB(0.9 + noise * 0.06, 0.82 + noise * 0.07, 0.7);
      colors.set([color.r, color.g, color.b], v * 3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, this.assets.materials.ground);
    mesh.receiveShadow = true;
    return mesh;
  }

  private roads(group: THREE.Group, chunk: number): void {
    const m = this.assets.materials;
    const asphalt: Ribbon = { position: [], normal: [], uv: [] };
    const paint: Ribbon = { position: [], normal: [], uv: [] };
    const kerb: Ribbon = { position: [], normal: [], uv: [] };
    const paving: Ribbon = { position: [], normal: [], uv: [] };
    const piers: THREE.Matrix4[] = [];
    for (const road of this.chunkRoads.get(chunk) ?? []) {
      const p = road.points;
      const n = p.length / 3;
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
      let dist = 0;
      for (let i = 0; i + 1 < n; i++) {
        const len = Math.hypot(p[i * 3 + 3] - p[i * 3], p[i * 3 + 5] - p[i * 3 + 2]);
        const at = (k: number, lateral: number, lift = 0): [number, number, number] => [p[k * 3] + side[k][0] * lateral, p[k * 3 + 1] + lift, p[k * 3 + 2] + side[k][1] * lateral];
        strip(asphalt, at(i, -half), at(i, half), at(i + 1, half), at(i + 1, -half), [0, dist / 4, road.width / 4, (dist + len) / 4]);
        if (road.c <= 4 && !road.oneway) strip(paint, at(i, -half, 0.02), at(i, half, 0.02), at(i + 1, half, 0.02), at(i + 1, -half, 0.02), [0, dist / 9, 1, (dist + len) / 9]);
        if (road.c <= 3 && !road.level) {
          for (const s of [-1, 1]) {
            strip(paving, at(i, s * half, 0.18), at(i, s * (half + 2.2), 0.18), at(i + 1, s * (half + 2.2), 0.18), at(i + 1, s * half, 0.18), [0, dist / 2.5, 1, (dist + len) / 2.5], s < 0);
            strip(kerb, at(i, s * half), at(i, s * half, 0.2), at(i + 1, s * half, 0.2), at(i + 1, s * half), [0, 0, 1, 1], s < 0, true);
          }
        }
        if (road.level && p[i * 3 + 1] - this.groundAt(p[i * 3], p[i * 3 + 2]) > 1.5) {
          for (const s of [-1, 1]) strip(kerb, at(i, s * half, -0.7), at(i, s * half, 0.8), at(i + 1, s * half, 0.8), at(i + 1, s * half, -0.7), [0, 0, 1, 1], s < 0, true);
          strip(kerb, at(i, half, -0.7), at(i, -half, -0.7), at(i + 1, -half, -0.7), at(i + 1, half, -0.7), [0, 0, 1, 1]);
          if (Math.floor(dist / 36) !== Math.floor((dist + len) / 36)) {
            const y = p[i * 3 + 1] - 0.7;
            const g = this.groundAt(p[i * 3], p[i * 3 + 2]);
            const near = this.nearest(p[i * 3], p[i * 3 + 2]);
            if (near && near.d > near.half + 1) piers.push(placement(p[i * 3], g, p[i * 3 + 2], 0, 1.3, y - g, 1.3));
          }
        }
        dist += len;
      }
    }
    const add = (r: Ribbon, material: THREE.Material, order = 0) => {
      if (!r.position.length) return;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(r.position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(r.normal, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(r.uv, 2));
      const mesh = new THREE.Mesh(geometry, material);
      mesh.receiveShadow = true;
      mesh.renderOrder = order;
      group.add(mesh);
    };
    add(asphalt, m.asphalt);
    add(paint, m.roadPaint, 1);
    add(paving, m.paving);
    add(kerb, m.kerb);
    if (piers.length) group.add(instanced(unitBox, m.pierConcrete, piers, true));
  }

  private polygons(group: THREE.Group, chunk: number): void {
    for (const [map, material, lift] of [[this.chunkWater, this.assets.materials.water, 0.2], [this.chunkParks, this.assets.materials.park, 0.06]] as const) {
      for (const ring of map.get(chunk) ?? []) {
        const shape = new THREE.Shape();
        let cx = 0;
        let cz = 0;
        for (let i = 0; i < ring.length; i += 2) {
          shape[i ? 'lineTo' : 'moveTo'](ring[i], -ring[i + 1]);
          cx += ring[i] / (ring.length / 2);
          cz += ring[i + 1] / (ring.length / 2);
        }
        const geometry = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = this.groundAt(cx, cz) + lift;
        mesh.receiveShadow = true;
        group.add(mesh);
      }
    }
  }

  /** Free cells near the line, filled in deterministically where the map has no buildings. */
  private infill(chunk: number, rnd: () => number, trees: [number, number, number][], temples: THREE.Matrix4[]): Building[] {
    const out: Building[] = [];
    const t = this.track;
    const seen = new Set<string>();
    const i0 = Math.floor((chunk * CHUNK) / t.step);
    const i1 = Math.min(t.count - 1, Math.floor(((chunk + 1) * CHUNK) / t.step) - 1);
    for (let i = i0; i <= i1; i += 3) {
      const heading = headingAt(t, i * t.step);
      const rx = -Math.cos(heading);
      const rz = Math.sin(heading);
      for (let lateral = -270; lateral <= 270; lateral += 12) {
        const cx = Math.round((t.x[i] + rx * lateral) / 13);
        const cz = Math.round((t.z[i] + rz * lateral) / 13);
        const key = `${cx},${cz}`;
        if (seen.has(key) || this.occupied.has(key)) continue;
        seen.add(key);
        const x = cx * 13 + (rnd() - 0.5) * 3;
        const z = cz * 13 + (rnd() - 0.5) * 3;
        const n = this.nearest(x, z);
        if (!n || n.d < n.half + 10 || Math.floor(n.s / CHUNK) !== chunk) continue;
        if (Math.abs(n.rail - n.ground) < 5 && n.d < n.half + 16) continue;
        // Sparser beyond 140 m: it only has to read as city from a distance.
        const density = this.density * (n.d > 140 ? 0.28 : 0.5);
        const r = rnd();
        if (r < density) {
          const type = rnd() < 0.12 ? 1 : rnd() < 0.06 ? 2 : 0;
          const h = type === 1 ? 10 + rnd() * 18 : type === 2 ? 4 + rnd() * 3 : 4 + rnd() * rnd() * 12;
          out.push({ x, z, w: 7.5 + rnd() * 3.5, d: 7.5 + rnd() * 3.5, angle: -heading + (rnd() - 0.5) * 0.12, h, type });
        } else if (r < density + (n.d > 140 ? 0.08 : 0.16)) {
          trees.push([x, z, rnd()]);
        } else if (r > 0.997 && temples.length < 1 && n.d < 140) {
          temples.push(placement(x, n.ground, z, heading + Math.PI / 2));
        }
      }
    }
    return out;
  }

  private structuresAndTrees(group: THREE.Group, chunk: number): void {
    const rnd = seeded(chunk * 7919 + 5);
    const trees: [number, number, number][] = [];
    const temples: THREE.Matrix4[] = [];
    const buildings = (this.chunkBuildings.get(chunk) ?? []).concat(this.infill(chunk, rnd, trees, temples));
    const boxes: THREE.Matrix4[][] = [[], [], []];
    const colors: THREE.Color[][] = [[], [], []];
    const parapets: THREE.Matrix4[] = [];
    const tanks: THREE.Matrix4[] = [];
    const signs: Ribbon = { position: [], normal: [], uv: [] };
    for (const b of buildings) {
      const y = this.groundAt(b.x, b.z) - 0.3;
      const type = b.type < 3 ? b.type : 0;
      const yaw = -b.angle;
      boxes[type].push(placement(b.x, y, b.z, yaw, b.w, b.h + 0.3, b.d));
      const palette = type === 0 ? HOUSE_COLORS : type === 1 ? OFFICE_COLORS : SHED_COLORS;
      colors[type].push(new THREE.Color(palette[Math.floor(rnd() * palette.length)]));
      const n = this.nearest(b.x, b.z);
      if (!n || n.d > 120 || type === 2) continue;
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const local = (u: number, v: number): [number, number] => [b.x + u * cos + v * sin, b.z - u * sin + v * cos];
      const top = y + b.h + 0.3;
      for (const [u, v, sx, sz] of [[0, b.d / 2 - 0.1, b.w, 0.2], [0, -b.d / 2 + 0.1, b.w, 0.2], [b.w / 2 - 0.1, 0, 0.2, b.d], [-b.w / 2 + 0.1, 0, 0.2, b.d]]) {
        const [px, pz] = local(u, v);
        parapets.push(placement(px, top, pz, yaw, sx, 0.75, sz));
      }
      if (rnd() < 0.45) {
        const [px, pz] = local((rnd() - 0.5) * b.w * 0.5, (rnd() - 0.5) * b.d * 0.5);
        tanks.push(placement(px, top, pz, rnd() * 3, 0.8 + rnd() * 0.3, 0.8 + rnd() * 0.3, 0.8 + rnd() * 0.3));
      }
      if (n.d < 55 && b.h > 3.5 && rnd() < 0.4) {
        // Shop board on the face that looks towards the line.
        const t = this.track;
        const dx = t.x[n.i] - b.x;
        const dz = t.z[n.i] - b.z;
        const faces: [number, number, number, number, number][] = [[1, 0, b.w / 2, b.d, 0], [-1, 0, b.w / 2, b.d, 0], [0, 1, b.d / 2, b.w, 1], [0, -1, b.d / 2, b.w, 1]];
        let best = faces[0];
        let score = -Infinity;
        for (const f of faces) {
          const nx = f[0] * cos + f[1] * sin;
          const nz = -f[0] * sin + f[1] * cos;
          const dot = nx * dx + nz * dz;
          if (dot > score) [score, best] = [dot, f];
        }
        const [fu, fv, offset, width] = best;
        const nx = fu * cos + fv * sin;
        const nz = -fu * sin + fv * cos;
        const cx = b.x + nx * (offset + 0.06);
        const cz = b.z + nz * (offset + 0.06);
        const half = Math.min(width - 0.6, 6) / 2;
        const tx = nz * half;
        const tz = -nx * half;
        const cell = Math.floor(rnd() * 16);
        const u0 = (cell % 4) / 4;
        const v0 = Math.floor(cell / 4) / 4;
        strip(signs, [cx - tx, y + 3.1, cz - tz], [cx + tx, y + 3.1, cz + tz], [cx + tx, y + 4.0, cz + tz], [cx - tx, y + 4.0, cz - tz], [u0, v0, u0 + 0.25, v0 + 0.25], false, true);
      }
    }
    const materials = [this.assets.materials.houses, this.assets.materials.offices, this.assets.materials.sheds];
    boxes.forEach((list, type) => {
      if (!list.length) return;
      const mesh = instanced(unitBox, materials[type], list, true);
      colors[type].forEach((c, i) => mesh.setColorAt(i, c));
      group.add(mesh);
    });
    if (parapets.length) group.add(instanced(unitBox, this.assets.materials.parapetRoof, parapets, false));
    this.addProp(group, this.assets.props.water_tank, tanks, false);
    this.addProp(group, this.assets.props.temple, temples, true);
    if (signs.position.length) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(signs.position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(signs.normal, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(signs.uv, 2));
      group.add(new THREE.Mesh(geometry, this.assets.materials.shopSigns));
    }
    this.street(group, chunk, rnd, trees);
  }

  private street(group: THREE.Group, chunk: number, rnd: () => number, trees: [number, number, number][]): void {
    const lights: THREE.Matrix4[] = [];
    const boards: THREE.Matrix4[] = [];
    for (const road of this.chunkRoads.get(chunk) ?? []) {
      if (road.level) continue;
      const p = road.points;
      let next = 8 + rnd() * 10;
      let lamp = 20;
      let dist = 0;
      for (let i = 0; i + 1 < p.length / 3; i++) {
        const dx = p[i * 3 + 3] - p[i * 3];
        const dz = p[i * 3 + 5] - p[i * 3 + 2];
        const len = Math.hypot(dx, dz) || 1;
        const sx = -dz / len;
        const sz = dx / len;
        const offset = road.width / 2 + 3.2;
        while (next < dist + len) {
          const t = (next - dist) / len;
          const side = rnd() < 0.5 ? -1 : 1;
          if (rnd() < (road.c <= 4 ? 0.8 : 0.35) * this.density) trees.push([p[i * 3] + dx * t + sx * offset * side, p[i * 3 + 2] + dz * t + sz * offset * side, rnd()]);
          next += 11 + rnd() * 14;
        }
        if (road.c <= 3) {
          while (lamp < dist + len) {
            const t = (lamp - dist) / len;
            const x = p[i * 3] + dx * t + sx * (road.width / 2 + 0.8);
            const z = p[i * 3 + 2] + dz * t + sz * (road.width / 2 + 0.8);
            lights.push(placement(x, this.groundAt(x, z), z, Math.atan2(-sx, -sz) - Math.PI / 2));
            lamp += 42;
          }
        }
        if (road.c <= 2 && boards.length < 2 && rnd() < 0.015) {
          const x = p[i * 3] + sx * (road.width / 2 + 7);
          const z = p[i * 3 + 2] + sz * (road.width / 2 + 7);
          const n = this.nearest(x, z);
          if (n && n.d > n.half + 8) boards.push(placement(x, this.groundAt(x, z), z, Math.atan2(dx, dz) + Math.PI + 0.35));
        }
        dist += len;
      }
    }
    for (const ring of this.chunkParks.get(chunk) ?? []) {
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (let i = 0; i < ring.length; i += 2) {
        minX = Math.min(minX, ring[i]);
        maxX = Math.max(maxX, ring[i]);
        minZ = Math.min(minZ, ring[i + 1]);
        maxZ = Math.max(maxZ, ring[i + 1]);
      }
      const count = Math.min(120, ((maxX - minX) * (maxZ - minZ)) / 160) * this.density;
      for (let k = 0; k < count; k++) {
        const x = minX + rnd() * (maxX - minX);
        const z = minZ + rnd() * (maxZ - minZ);
        if (inside(ring, x, z)) trees.push([x, z, rnd()]);
      }
    }
    const species: THREE.Matrix4[][] = [[], [], []];
    for (const [x, z, r] of trees) {
      const n = this.nearest(x, z);
      if (!n || n.d < n.half + 6) continue;
      const kind = r < 0.45 ? 0 : r < 0.68 ? 1 : 2;
      const scale = 0.7 + rnd() * 0.45;
      species[kind].push(placement(x, n.ground - 0.1, z, rnd() * 6.28, scale, scale, scale));
    }
    const p = this.assets.props;
    this.addProp(group, p.tree_broad, species[0], true);
    this.addProp(group, p.tree_gulmohar, species[1], true);
    this.addProp(group, p.tree_palm, species[2], true);
    this.addProp(group, p.streetlight, lights, false);
    this.billboards(group, boards, chunk);
  }

  private billboards(group: THREE.Group, matrices: THREE.Matrix4[], chunk: number): void {
    if (!matrices.length) return;
    const index = chunk % 4;
    this.billboardMaterials[index] ??= new THREE.MeshStandardMaterial({ map: advert(chunk % 8, 512, 264, true), emissive: 0xffffff, emissiveMap: advert(chunk % 8, 512, 264, true), emissiveIntensity: 0.1 });
    for (const part of this.assets.props.billboard) {
      const material = part.material.name === 'billboard_face' ? this.billboardMaterials[index] : part.material;
      group.add(instanced(part.geometry, material, matrices, true));
    }
  }

  private addProp(group: THREE.Group, prop: Prop, matrices: THREE.Matrix4[], shadows: boolean): void {
    if (!matrices.length) return;
    for (const part of prop) group.add(instanced(part.geometry, part.material, matrices, shadows));
  }
}

interface Ribbon {
  position: number[];
  normal: number[];
  uv: number[];
}

/** Append a quad (a, b, c, d in order) facing up, or along its own normal when `vertical`. */
function strip(r: Ribbon, a: number[], b: number[], c: number[], d: number[], uv: [number, number, number, number], flip = false, vertical = false): void {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = d[0] - a[0];
  const vy = d[1] - a[1];
  const vz = d[2] - a[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  nx /= len;
  ny /= len;
  nz /= len;
  let reverse = flip;
  if (!vertical) reverse = ny < 0;
  if (reverse) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }
  const [u0, v0, u1, v1] = uv;
  const quad: [number[], number, number][] = [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]];
  for (const k of reverse ? [0, 2, 1, 3, 5, 4] : [0, 1, 2, 3, 4, 5]) {
    const [p, u, v] = quad[k];
    r.position.push(p[0], p[1], p[2]);
    r.normal.push(nx, ny, nz);
    r.uv.push(u, v);
  }
}

function inside(ring: number[], x: number, z: number): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const zi = ring[i + 1];
    const zj = ring[j + 1];
    if (zi > z !== zj > z && x < ((ring[j] - ring[i]) * (z - zi)) / (zj - zi) + ring[i]) hit = !hit;
  }
  return hit;
}
