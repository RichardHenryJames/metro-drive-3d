/**
 * The city beside the line, built chunk by chunk: terrain, streets, water and parks,
 * buildings from real footprints (and invented ones where the map is empty), trees and
 * street life.
 */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import type { LineData } from '../line/types';
import type { Assets, Prop } from './assets';
import { Builder, uberMaterial } from './batch';
import { Architect, FacadeBuilder, inside, ringArea, SignBuilder, type Plot, type Sinks } from './buildings';
import { cellKey, ribbon, ribbonMesh, Streets, type Road, type StreetSinks } from './roads';
import { instanced, placement } from './structures';
import { cityStyle, shopNames, type CityStyle } from './styles';import { advert, seeded, shopSignAtlas, SIGN_COLUMNS, SIGN_ROWS } from './textures';
import { E_RICKSHAW, GOODS, PAINT } from './traffic';
import { Planting } from './vegetation';

export type { Road } from './roads';
export const CHUNK = 200;
const TILE = 100;
const CELL = 100;
/** Spacing of the lots filled where the map has no buildings. */
const LOT = 13;

export interface Nearest {
  i: number;
  s: number;
  d: number;
  ground: number;
  rail: number;
  /** Half the distance between the two tracks plus the deck margin. */
  half: number;
}

/** How much city to build; distances are from the line. */
export interface CityDetail {
  radius: number;
  near: number;
  mid: number;
  trees: number;
  density: number;
}

/** Ground kept clear, e.g. under a landmark model. */
export interface Exclusion {
  x: number;
  z: number;
  hx: number;
  hz: number;
  cos: number;
  sin: number;
  y: number;
}

/** Water, drawn apart from the chunks because a river stretches across many of them. */
interface Area {
  ring: number[];
  box: [number, number, number, number];
  /** Surface height. */
  level: number;
  mesh?: THREE.Mesh;
}

interface Extras {
  trees: [number, number, number][];
  shrubs: [number, number, number][];
  temples: THREE.Matrix4[];
  mosques: THREE.Matrix4[];
  churches: THREE.Matrix4[];
}

const hashPoint = (x: number, z: number) => (Math.imul(Math.round(x * 10), 73856093) ^ Math.imul(Math.round(z * 10), 19349663)) >>> 0;

export class City {
  readonly chunkRoads = new Map<number, Road[]>();
  readonly style: CityStyle;
  readonly streets: Streets;
  readonly exclusions: Exclusion[] = [];
  /** Water surfaces. */
  readonly areas = new THREE.Group();
  private readonly surfaces: Area[] = [];
  private readonly plots = new Map<number, Plot[]>();
  private readonly waterGrid = new Map<number, Area[]>();
  private readonly parkGrid = new Map<number, { ring: number[] }[]>();
  /** Footprints by 40 m cell, to keep trees and infill out of real buildings. */
  private readonly built = new Map<number, number[][]>();
  private readonly hash = new Map<number, number[]>();
  private readonly occupied = new Set<number>();
  /** Chainages where bridge roads run close to the line. */
  private readonly flyovers: number[] = [];
  private readonly architect: Architect;
  private readonly billboards: THREE.MeshStandardMaterial[];
  private readonly wireMaterial = new THREE.LineBasicMaterial({ color: 0x333333, transparent: true, opacity: 0.55, depthWrite: false });
  private readonly poolMaterial: THREE.MeshBasicMaterial;
  private readonly track: Track;
  private readonly assets: Assets;
  private readonly detail: CityDetail;

  constructor(track: Track, line: LineData, assets: Assets, detail: CityDetail) {
    this.track = track;
    this.assets = assets;
    this.detail = detail;
    this.style = cityStyle(line.city);
    this.architect = new Architect(this.style);
    for (let i = 0; i < track.count; i++) {
      const key = cellKey(Math.floor(track.x[i] / CELL), Math.floor(track.z[i] / CELL));
      let list = this.hash.get(key);
      if (!list) this.hash.set(key, (list = []));
      list.push(i);
    }
    this.streets = new Streets(line.roads, (x, z) => this.groundAt(x, z), (x, z, y, half) => this.clearOfTrack(x, z, y, half));
    for (const road of this.streets.roads) {
      const n = road.points.length / 3;
      const m = Math.floor(n / 2) * 3;
      road.distance = this.nearest(road.points[m], road.points[m + 2])?.d;
      this.file(this.chunkRoads, road.points[m], road.points[m + 2], road);
      for (let i = 0; i < n; i++) this.occupy(road.points[i * 3], road.points[i * 3 + 2], road.width / 2 + 3);
    }
    this.loadWater(line.water);
    this.loadParks(line.parks);
    this.loadBuildings(line);

    const atlas = shopSignAtlas(shopNames(this.style, SIGN_COLUMNS * SIGN_ROWS));
    const signs = assets.materials.shopSigns;
    signs.map?.dispose();
    signs.map = signs.emissiveMap = atlas;
    signs.needsUpdate = true;
    this.billboards = [0, 3, 5, 6].map((i) => {
      const map = advert(i, 512, 264, true, this.style.language);
      return new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.25 });
    });
    this.poolMaterial = assets.materials.lightPool;
  }

  private loadBuildings(line: LineData): void {
    const f = line.footprints ?? [];
    for (let i = 0; i + 2 < f.length; ) {
      const count = f[i];
      const ring: number[] = [];
      for (let k = 0; k < count; k++) ring.push(f[i + 3 + k * 2] / 10, f[i + 4 + k * 2] / 10);
      if (count >= 3) this.addPlot(ring, f[i + 1] / 10, f[i + 2]);
      i += 3 + count * 2;
    }
    const b = line.buildings;
    for (let i = 0; i < b.length; i += 7) {
      const [x, z, w, d] = [b[i] / 10, b[i + 1] / 10, b[i + 2] / 10, b[i + 3] / 10];
      if (this.inBuilding(x, z)) continue;
      const a = (b[i + 4] * Math.PI) / 180;
      this.addPlot(rectangle(x, z, w, d, a), b[i + 5] / 10, b[i + 6]);
    }
  }

  private addPlot(ring: number[], h: number, type: number): void {
    const area = ringArea(ring);
    if (Math.abs(area) < 14) return;
    if (area < 0) {
      for (let i = 0, j = ring.length - 2; i < j; i += 2, j -= 2) {
        [ring[i], ring[j]] = [ring[j], ring[i]];
        [ring[i + 1], ring[j + 1]] = [ring[j + 1], ring[i + 1]];
      }
    }
    let x = 0;
    let z = 0;
    for (let i = 0; i < ring.length; i += 2) {
      x += ring[i];
      z += ring[i + 1];
    }
    x /= ring.length / 2;
    z /= ring.length / 2;
    const n = this.nearest(x, z);
    if (!n) return;
    let margin = this.clearance(x, z, n);
    for (let i = 0; i < ring.length; i += 2) margin = Math.min(margin, this.clearance(ring[i], ring[i + 1], n));
    const structure = this.track.structure(n.s);
    if (structure !== 'tunnel') {
      if (margin < 9 && this.nearStation(n.s)) return;
      // Under the viaduct only low buildings fit; on the ground nothing does.
      if (margin < 1.2) {
        const clear = n.rail - n.ground - 3.4;
        if (structure !== 'elevated' || clear < 3) return;
        h = Math.min(h, clear);
      }
    }
    const key = Math.floor(n.s / CHUNK);
    let list = this.plots.get(key);
    if (!list) this.plots.set(key, (list = []));
    list.push({ ring, h: Math.max(2.8, h), type, x, z, seed: hashPoint(x, z) });
    this.occupyArea(ring, 5);
    for (const k of gridKeys(ring, 40)) {
      let cell = this.built.get(k);
      if (!cell) this.built.set(k, (cell = []));
      cell.push(ring);
    }
  }

  private inBuilding(x: number, z: number): boolean {
    return !!this.built.get(cellKey(Math.floor(x / 40), Math.floor(z / 40)))?.some((ring) => inside(ring, x, z));
  }

  private loadWater(polygons: number[][]): void {
    for (const p of polygons) {
      const ring = p.map((v) => v / 10);
      const ground = this.lowestGround(ring);
      if (ground === undefined) continue;
      const water: Area = { ring, box: bounds(ring), level: ground - 0.15 };
      this.surfaces.push(water);
      this.index(this.waterGrid, water);
      this.occupyArea(ring);
    }
  }

  /** Parks are painted onto the terrain; the lot scan plants them. */
  private loadParks(polygons: number[][]): void {
    for (const p of polygons) {
      const ring = p.map((v) => v / 10);
      this.index(this.parkGrid, { ring });
      this.occupyArea(ring);
    }
  }

  private index<T extends { ring: number[] }>(grid: Map<number, T[]>, area: T): void {
    for (const key of gridKeys(area.ring, CELL)) {
      let list = grid.get(key);
      if (!list) grid.set(key, (list = []));
      list.push(area);
    }
  }

  /** Ground height beside the line where a shape comes closest to it. */
  private lowestGround(ring: number[]): number | undefined {
    let low: number | undefined;
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const dx = ring[i] - ring[j];
      const dz = ring[i + 1] - ring[j + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 150));
      for (let k = 0; k < steps; k++) {
        const n = this.nearest(ring[j] + (dx * k) / steps, ring[j + 1] + (dz * k) / steps);
        if (n && (low === undefined || n.ground < low)) low = n.ground;
      }
    }
    return low;
  }

  private areaAt<T extends { ring: number[] }>(grid: Map<number, T[]>, x: number, z: number): T | undefined {
    return grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))?.find((a) => inside(a.ring, x, z));
  }

  private waterLevel(x: number, z: number): number | undefined {
    return this.areaAt(this.waterGrid, x, z)?.level;
  }

  /** Creates and shows the water within `reach` of a point. */
  showAreas(x: number, z: number, reach: number): void {
    for (const area of this.surfaces) {
      const near = boxDistance(area.box, x, z) < reach;
      if (near && !area.mesh) {
        area.mesh = this.waterMesh(area.ring, area.level);
        this.areas.add(area.mesh);
      }
      if (area.mesh) area.mesh.visible = near;
    }
  }

  private waterMesh(ring: number[], level: number): THREE.Mesh {
    const position: number[] = [];
    for (let i = 0; i < ring.length; i += 2) position.push(ring[i], level, ring[i + 1]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(position.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    geometry.setIndex(triangulate(ring).flat());
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, this.assets.materials.water);
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Closest track sample to a point, or undefined when far from the line. */
  nearest(x: number, z: number, rings = 5): Nearest | undefined {
    const cx = Math.floor(x / CELL);
    const cz = Math.floor(z / CELL);
    let best = -1;
    let bd = Infinity;
    for (let ring = 0; ring <= rings; ring++) {
      for (let dx = -ring; dx <= ring; dx++) {
        // Inner cells were searched by smaller rings, so only visit the edge.
        const step = Math.abs(dx) === ring ? 1 : 2 * ring;
        for (let dz = -ring; dz <= ring; dz += step) {
          const list = this.hash.get(cellKey(cx + dx, cz + dz));
          if (!list) continue;
          for (const i of list) {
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

  /** Ground at the closest point of the whole line, for places far from it. */
  private closestGround(x: number, z: number): number {
    const t = this.track;
    let best = 0;
    for (let i = 1; i < t.x.length; i++) if ((t.x[i] - x) ** 2 + (t.z[i] - z) ** 2 < (t.x[best] - x) ** 2 + (t.z[best] - z) ** 2) best = i;
    return t.ground[best];
  }

  /** Metres between a point and the edge of the viaduct or track bed. */
  private clearance(x: number, z: number, n: Nearest): number {
    const t = this.track;
    return Math.hypot(x - (t.x[n.i] + t.ox[n.i]) / 2, z - (t.z[n.i] + t.oz[n.i]) / 2) - n.half;
  }

  /** Flyovers pass under the viaduct where there is room, otherwise over the track. */
  private clearOfTrack(x: number, z: number, y: number, halfWidth: number): number {
    const n = this.nearest(x, z, 1);
    if (!n || this.track.structure(n.s) === 'tunnel') return y;
    if (n.d - halfWidth < 10) this.flyovers.push(n.s);
    // Ramps at 1 in 10 either side, so the deck height changes smoothly.
    const ramp = Math.max(0, this.clearance(x, z, n) - halfWidth - 1.5) * 0.1;
    return n.rail - 6 > n.ground + 0.5 ? Math.min(y, n.rail - 6 + ramp) : Math.max(y, n.rail + 6.5 - ramp);
  }

  /** True when a flyover runs beneath the line within `reach` metres of chainage s. */
  flyoverNear(s: number, reach: number): boolean {
    return this.flyovers.some((at) => Math.abs(at - s) < reach);
  }

  private nearStation(s: number, margin = 12): boolean {
    const reach = this.track.trainLength / 2 + margin;
    return this.track.stations.some((st) => Math.abs(st.s - s) < reach);
  }

  excluded(x: number, z: number, margin = 0): Exclusion | undefined {
    return this.exclusions.find((e) => {
      const dx = x - e.x;
      const dz = z - e.z;
      return Math.abs(dx * e.cos - dz * e.sin) < e.hx + margin && Math.abs(dx * e.sin + dz * e.cos) < e.hz + margin;
    });
  }

  /** Keeps a landmark's footprint clear and returns the ground height to stand it on. */
  exclude(x: number, z: number, heading: number, box: THREE.Box3): number {
    const y = this.nearest(x, z, 12)?.ground ?? this.closestGround(x, z);
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    this.exclusions.push({ x: x + cx * cos + cz * sin, z: z - cx * sin + cz * cos, hx: (box.max.x - box.min.x) / 2, hz: (box.max.z - box.min.z) / 2, cos, sin, y });
    return y;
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
    const r = Math.ceil(radius / LOT);
    const cx = Math.round(x / LOT);
    const cz = Math.round(z / LOT);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.hypot(i, j) * LOT <= radius + 6) this.occupied.add(cellKey(cx + i, cz + j));
  }

  /** Marks the lots covered by a polygon (or within `margin` of it) as taken. */
  private occupyArea(ring: number[], margin = 0): void {
    const [minX, minZ, maxX, maxZ] = bounds(ring);
    if ((maxX - minX) * (maxZ - minZ) > 4e5) return;
    for (let cx = Math.ceil((minX - margin) / LOT); cx <= (maxX + margin) / LOT; cx++) {
      for (let cz = Math.ceil((minZ - margin) / LOT); cz <= (maxZ + margin) / LOT; cz++) {
        if (inside(ring, cx * LOT, cz * LOT) || (margin && ringDistance(ring, cx * LOT, cz * LOT) < margin)) this.occupied.add(cellKey(cx, cz));
      }
    }
  }

  /** Builds one chunk into `group`, yielding often enough to spread the work over frames. */
  *build(chunk: number, group: THREE.Group): Generator<void, void, void> {
    const m = this.assets.materials;
    const add = (mesh: THREE.Object3D | null) => {
      if (mesh) {
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        group.add(mesh);
      }
    };
    yield* this.terrain(chunk, add);

    const near: Sinks = { walls: new FacadeBuilder(), detail: new Builder(), signs: new SignBuilder() };
    const far: Sinks = { walls: new FacadeBuilder(), detail: new Builder(), signs: near.signs };
    const sinks: StreetSinks = { asphalt: ribbon(), paving: ribbon(), paint: far.detail, wires: [], lamps: [], poles: [], signals: [], pools: [], shrubs: [] };
    yield* this.roads(chunk, sinks);
    add(ribbonMesh(sinks.asphalt, m.asphalt));
    add(ribbonMesh(sinks.paving, m.paving));
    yield;
    this.viaductMedian(chunk, sinks);
    yield;

    const rnd = seeded(chunk * 7919 + 5);
    const extras: Extras = { trees: [], shrubs: sinks.shrubs, temples: [], mosques: [], churches: [] };
    const plots = (this.plots.get(chunk) ?? []).concat(yield* this.infill(chunk, rnd, extras));
    for (const plot of plots) {
      if (this.excluded(plot.x, plot.z, 4)) continue;
      this.construct(plot, near, far);
      yield;
    }
    add(near.walls.mesh(m.houses, true));
    yield;
    add(far.walls.mesh(m.offices, false));
    add(near.signs.mesh(m.shopSigns));
    yield;

    const planting = new Planting(this.style);
    yield* this.greenery(chunk, planting, far.detail, extras);
    const ads = yield* this.streetProps(chunk, far.detail, near.detail, extras, sinks, rnd);
    yield;
    add(near.detail.mesh(uberMaterial(), true));
    yield;
    add(far.detail.mesh(uberMaterial(), false));
    yield;
    for (const mesh of planting.meshes(this.assets, true)) add(mesh);
    for (const [material, matrices, geometry] of ads) add(instanced(geometry, material, matrices));
    add(this.wires(sinks.wires));
    add(this.pools(sinks.pools));
  }

  private construct(plot: Plot, near: Sinks, far: Sinks): void {
    const n = this.nearest(plot.x, plot.z);
    if (!n) return;
    const lod = n.d < this.detail.near ? 0 : n.d < this.detail.mid ? 1 : 2;
    const t = this.track;
    let lx = t.x[n.i] - plot.x;
    let lz = t.z[n.i] - plot.z;
    const ll = Math.hypot(lx, lz) || 1;
    lx /= ll;
    lz /= ll;
    const road = lod < 2 ? this.streets.nearestRoad(plot.x, plot.z, 28) : undefined;
    let fx = road ? road.x - plot.x : lx;
    let fz = road ? road.z - plot.z : lz;
    const fl = Math.hypot(fx, fz) || 1;
    fx /= fl;
    fz /= fl;
    this.architect.build(plot, { ground: n.ground, lod, fx, fz, lx, lz }, lod === 0 ? near : far);
  }

  private *terrain(chunk: number, add: (o: THREE.Object3D | null) => void): Generator<void, void, void> {
    const t = this.track;
    const radius = this.detail.radius;
    const tiles = new Set<number>();
    const i0 = Math.floor((chunk * CHUNK) / t.step);
    const i1 = Math.min(t.count - 1, Math.ceil(((chunk + 1) * CHUNK) / t.step));
    const reach = Math.ceil(radius / TILE);
    for (let i = i0; i <= i1; i += 10) {
      const tx = Math.floor(t.x[i] / TILE);
      const tz = Math.floor(t.z[i] / TILE);
      for (let dx = -reach; dx <= reach; dx++) for (let dz = -reach; dz <= reach; dz++) tiles.add(cellKey(tx + dx, tz + dz));
    }
    // Landmarks farther out than the city still need ground under them.
    const grounds = new Set<number>();
    for (const e of this.exclusions) {
      const n = this.nearest(e.x, e.z, 12);
      if (!n || Math.floor(n.s / CHUNK) !== chunk) continue;
      const r = Math.hypot(e.hx, e.hz) + 60;
      for (let tx = Math.floor((e.x - r) / TILE); tx <= (e.x + r) / TILE; tx++) {
        for (let tz = Math.floor((e.z - r) / TILE); tz <= (e.z + r) / TILE; tz++) grounds.add(cellKey(tx, tz));
      }
    }
    for (const key of grounds) tiles.add(key);
    const position: number[] = [];
    const uv: number[] = [];
    const colour: number[] = [];
    const index: number[] = [];
    let built = 0;
    for (const key of tiles) {
      const [tx, tz] = cellOf(key);
      const centre = this.nearest((tx + 0.5) * TILE, (tz + 0.5) * TILE, 12);
      if (!centre) continue;
      const beyond = centre.d > radius;
      if (beyond ? !grounds.has(key) : Math.floor(centre.s / CHUNK) !== chunk) continue;
      const depth = centre.rail - centre.ground;
      const trench = centre.d < 90 && depth < 1 && depth > -8;
      const segments = trench ? 20 : centre.d < 150 ? 8 : 4;
      const base = position.length / 3;
      for (let j = 0; j <= segments; j++) {
        for (let k = 0; k <= segments; k++) {
          const x = (tx + k / segments) * TILE;
          const z = (tz + j / segments) * TILE;
          const n = this.nearest(x, z) ?? centre;
          let y = n.ground - 0.05;
          // Open a cutting where a ramp dips below ground; bored tunnels stay covered.
          const cut = n.rail - n.ground;
          if (n.d < n.half + 4 && cut < 0.8 && cut > -6) y = Math.min(y, n.rail - 1.6);
          const water = this.waterLevel(x, z);
          if (water !== undefined) y = Math.min(y, water - 0.8);
          const plot = this.excluded(x, z, 4);
          if (plot) y = Math.min(y, plot.y - 0.2);
          position.push(x, y, z);
          uv.push(x / 7, z / 7);
          colour.push(...(n.d >= n.half + 14 && this.areaAt(this.parkGrid, x, z) ? PARK : groundColour(x, z, n.d < n.half + 14)));
        }
        if (trench && j % 5 === 4) yield;
      }
      const row = segments + 1;
      for (let j = 0; j < segments; j++) {
        for (let k = 0; k < segments; k++) {
          const a = base + j * row + k;
          index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
        }
      }
      if (++built) yield;
    }
    if (index.length) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, this.assets.materials.ground);
      mesh.receiveShadow = true;
      add(mesh);
    }
    yield;
  }

  private *roads(chunk: number, sinks: StreetSinks): Generator<void, void, void> {
    let count = 0;
    for (const road of this.chunkRoads.get(chunk) ?? []) {
      const m = Math.floor(road.points.length / 6) * 3;
      const n = this.nearest(road.points[m], road.points[m + 2]);
      this.streets.build(road, sinks, !!n && n.d < this.detail.near + 90, hashPoint(road.points[0], road.points[2]));
      if (++count % 2 === 0) yield;
    }
  }

  /** The planted strip the viaduct stands on, where roads run along both sides of it. */
  private viaductMedian(chunk: number, sinks: StreetSinks): void {
    const t = this.track;
    const i0 = Math.ceil((chunk * CHUNK) / t.step);
    const i1 = Math.min(t.count - 1, Math.ceil(((chunk + 1) * CHUNK) / t.step));
    let previous: { x: number; z: number; rx: number; rz: number; w: number; y: number } | undefined;
    const paint = sinks.paint;
    for (let i = i0; i <= i1; i++) {
      const s = i * t.step;
      let current: typeof previous;
      if (t.structure(s) === 'elevated') {
        const x = (t.x[i] + t.ox[i]) / 2;
        const z = (t.z[i] + t.oz[i]) / 2;
        const tan = t.tangent(s);
        const rx = -tan.z;
        const rz = tan.x;
        if (!this.streets.onRoad(x, z, 0.6)) {
          const edge = (side: number) => {
            for (let d = 1.5; d < 20; d += 1) if (this.streets.onRoad(x + rx * d * side, z + rz * d * side, 0.4)) return d;
            return 0;
          };
          const left = edge(-1);
          const right = left ? edge(1) : 0;
          if (left && right) current = { x, z, rx, rz, w: Math.min(3.2, left - 0.4, right - 0.4), y: t.ground[i] };
        }
      }
      if (previous && current) {
        const p = previous;
        const c = current;
        const corner = (q: typeof p, side: number, inset: number, h: number): [number, number, number] => [q.x + q.rx * (q.w - inset) * side, q.y + h, q.z + q.rz * (q.w - inset) * side];
        for (const side of [-1, 1]) {
          for (let k = 0; k < 3; k++) {
            const mix = (a: [number, number, number], b: [number, number, number], f: number): [number, number, number] => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
            const a = mix(corner(p, side, 0, 0.02), corner(c, side, 0, 0.02), k / 3);
            const b = mix(corner(p, side, 0, 0.02), corner(c, side, 0, 0.02), (k + 1) / 3);
            const top = mix(corner(p, side, 0.12, 0.34), corner(c, side, 0.12, 0.34), (k + 1) / 3);
            const top0 = mix(corner(p, side, 0.12, 0.34), corner(c, side, 0.12, 0.34), k / 3);
            paint.paint((i * 3 + k) % 2 ? 0x202020 : 0xf0c21c);
            if (side > 0) paint.quad(a[0], a[1], a[2], b[0], b[1], b[2], top[0], top[1], top[2], top0[0], top0[1], top0[2]);
            else paint.quad(b[0], b[1], b[2], a[0], a[1], a[2], top0[0], top0[1], top0[2], top[0], top[1], top[2]);
          }
        }
        paint.paint(0x4f6b31);
        const a = corner(p, -1, 0.12, 0.34);
        const b = corner(p, 1, 0.12, 0.34);
        const d = corner(c, 1, 0.12, 0.34);
        const e = corner(c, -1, 0.12, 0.34);
        paint.quad(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2], e[0], e[1], e[2]);
        if (i % 2 === 0 && c.w > 1) sinks.shrubs.push([c.x + c.rx * (c.w - 0.8), c.y + 0.3, c.z + c.rz * (c.w - 0.8)], [c.x - c.rx * (c.w - 0.8), c.y + 0.3, c.z - c.rz * (c.w - 0.8)]);
      }
      previous = current;
    }
  }

  /** Buildings, trees and the odd shrine in lots the map leaves empty. */
  private *infill(chunk: number, rnd: () => number, extras: Extras): Generator<void, Plot[], void> {
    const out: Plot[] = [];
    const t = this.track;
    const seen = new Set<number>();
    const reach = Math.min(this.detail.radius - 30, 380);
    const style = this.style;
    const i0 = Math.floor((chunk * CHUNK) / t.step);
    const i1 = Math.min(t.count - 1, Math.floor(((chunk + 1) * CHUNK) / t.step) - 1);
    let lots = 0;
    for (let i = i0; i <= i1; i += 3) {
      const tan = t.tangent(i * t.step);
      const rx = -tan.z;
      const rz = tan.x;
      for (let lateral = -reach; lateral <= reach; lateral += 12) {
        const cx = Math.round((t.x[i] + rx * lateral) / LOT);
        const cz = Math.round((t.z[i] + rz * lateral) / LOT);
        const key = cellKey(cx, cz);
        if (seen.has(key)) continue;
        seen.add(key);
        const park = this.areaAt(this.parkGrid, cx * LOT, cz * LOT);
        if (!park && this.occupied.has(key)) continue;
        if (++lots % 12 === 0) yield;
        const x = cx * LOT + (rnd() - 0.5) * 2;
        const z = cz * LOT + (rnd() - 0.5) * 2;
        const n = this.nearest(x, z);
        if (!n || Math.floor(n.s / CHUNK) !== chunk) continue;
        if (park) {
          const tx = x + (rnd() - 0.5) * 8;
          const tz = z + (rnd() - 0.5) * 8;
          const leafy = (n.d < this.detail.trees ? 0.6 : 0.45) * this.detail.density;
          if (rnd() < leafy && !this.inBuilding(tx, tz) && this.waterLevel(tx, tz) === undefined) extras.trees.push([tx, n.ground, tz]);
          continue;
        }
        const structure = t.structure(n.s);
        if (structure !== 'tunnel') {
          const margin = this.clearance(x, z, n);
          if (margin < 8 || (structure === 'grade' && margin < 14) || (margin < 16 && this.nearStation(n.s))) continue;
        }
        if (this.excluded(x, z, 8) || this.waterLevel(x, z) !== undefined) continue;
        const far = n.d > 150;
        const density = this.detail.density * (far ? 0.55 : 0.7);
        const r = rnd();
        if (r < density) out.push(this.invent(x, z, rnd, n, style));
        else if (r < density + (far ? 0.14 : 0.2)) extras.trees.push([x, n.ground, z]);
        else if (n.d < 160 && r > 0.996 - (this.style.language === 'ml' ? 0.004 : 0)) {
          const yaw = Math.atan2(t.x[n.i] - x, t.z[n.i] - z);
          const matrix = placement(x, n.ground - 0.1, z, yaw);
          const pick = rnd();
          if (pick < 0.6 && !extras.temples.length) extras.temples.push(matrix);
          else if (pick < 0.85 && !extras.mosques.length) extras.mosques.push(matrix);
          else if (!extras.churches.length) extras.churches.push(matrix);
        }
      }
    }
    return out;
  }

  private invent(x: number, z: number, rnd: () => number, n: Nearest, style: CityStyle): Plot {
    const road = n.d < 200 ? this.streets.nearestRoad(x, z, 36) : undefined;
    const tan = road ? { x: road.dx, z: road.dz } : this.track.tangent(n.s);
    const angle = Math.atan2(tan.z, tan.x) + (rnd() - 0.5) * 0.08;
    const tower = rnd() < style.towers;
    const commercial = !tower && rnd() < (road && road.road.c <= 3 ? 0.35 : 0.07);
    const shed = !tower && !commercial && rnd() < 0.03;
    const w = tower ? 11.5 : 7 + rnd() * 4.2;
    const d = tower ? 11 : 7 + rnd() * 4.2;
    const [low, high] = style.storeys;
    const floors = tower ? 8 + Math.floor(rnd() * 12) : shed ? 1 : low + Math.floor(rnd() * rnd() * (high - low + 1.6));
    let ring = rectangle(x, z, w, d, angle);
    // Some homes step back at one corner.
    if (!tower && !shed && w > 8.5 && rnd() < 0.25) {
      const [ax, az, bx, bz, cx, cz, ex, ez] = ring;
      const fx = 0.35 + rnd() * 0.2;
      const fz = 0.35 + rnd() * 0.2;
      ring = [ax, az, bx, bz, bx + (cx - bx) * (1 - fz), bz + (cz - bz) * (1 - fz), bx + (cx - bx) * (1 - fz) + (ax - bx) * fx, bz + (cz - bz) * (1 - fz) + (az - bz) * fx, cx + (ex - cx) * fx, cz + (ez - cz) * fx, ex, ez];
    }
    return { ring, h: 3.5 + (floors - 1) * 3.1, type: shed ? 2 : commercial || (tower && rnd() < 0.5) ? 1 : 0, x, z, seed: hashPoint(x, z) };
  }

  private *greenery(chunk: number, planting: Planting, far: Builder, extras: Extras): Generator<void, void, void> {
    const rnd = seeded(chunk * 3571 + 9);
    const spots: [number, number, number][] = [...extras.trees];
    for (const road of this.chunkRoads.get(chunk) ?? []) {
      if (road.level) continue;
      const p = road.points;
      let next = 6 + rnd() * 12;
      let dist = 0;
      for (let i = 0; i + 1 < p.length / 3; i++) {
        const dx = p[i * 3 + 3] - p[i * 3];
        const dz = p[i * 3 + 5] - p[i * 3 + 2];
        const len = Math.hypot(dx, dz) || 1;
        while (next < dist + len) {
          const f = (next - dist) / len;
          const side = rnd() < 0.5 ? -1 : 1;
          const offset = road.width / 2 + (road.c <= 3 ? 1.8 : 1.4);
          const x = p[i * 3] + dx * f - (dz / len) * offset * side;
          const z = p[i * 3 + 2] + dz * f + (dx / len) * offset * side;
          if (rnd() < (road.c <= 4 ? 0.75 : 0.45) * this.detail.density && !this.streets.onRoad(x, z, 0.3, road) && !this.inBuilding(x, z)) spots.push([x, NaN, z]);
          next += 9 + rnd() * 13;
        }
        dist += len;
      }
      yield;
    }
    let count = 0;
    for (const [x, y, z] of spots) {
      const n = this.nearest(x, z);
      if (!n || (this.track.structure(n.s) !== 'tunnel' && this.clearance(x, z, n) < 3.5) || this.excluded(x, z, 3)) continue;
      const scale = 0.72 + rnd() * 0.45;
      planting.add(planting.species(rnd()), x, (Number.isNaN(y) ? n.ground : y) - 0.1, z, scale, rnd() * Math.PI * 2, n.d < this.detail.trees, far);
      if (++count % 20 === 0) yield;
    }
    for (const [x, y, z] of extras.shrubs) {
      const n = this.nearest(x, z);
      if (n) planting.add('bush', x, y, z, 0.8 + rnd() * 0.5, rnd() * Math.PI * 2, n.d < this.detail.trees, far);
    }
  }

  /** Lamps, poles, signals, shrines, shelters, carts and hoardings. */
  private *streetProps(
    chunk: number,
    far: Builder,
    near: Builder,
    extras: Extras,
    sinks: StreetSinks,
    rnd: () => number,
  ): Generator<void, [THREE.Material, THREE.Matrix4[], THREE.BufferGeometry][], void> {
    const props = this.assets.props;
    const ads = new Map<string, [THREE.Material, THREE.Matrix4[], THREE.BufferGeometry]>();
    const uber = uberMaterial();
    const stamp = (builder: Builder, prop: Prop, matrix: THREE.Matrix4) => {
      for (const part of prop) {
        if (part.material === uber) builder.baked(part.geometry, matrix);
        else {
          const material = this.billboards[(chunk + Math.floor(Math.abs(matrix.elements[12]) / 37)) % this.billboards.length];
          const key = `${material.uuid}:${part.geometry.uuid}`;
          let entry = ads.get(key);
          if (!entry) ads.set(key, (entry = [material, [], part.geometry]));
          entry[1].push(matrix);
        }
      }
    };
    for (const [x, y, z, yaw] of sinks.lamps) stamp(far, props.streetlight, placement(x, y, z, yaw));
    for (const [x, y, z, yaw] of sinks.poles) stamp(far, props.power_pole, placement(x, y, z, yaw));
    for (const [x, y, z, yaw] of sinks.signals) stamp(far, props.traffic_signal, placement(x, y, z, yaw));
    for (const matrix of extras.temples) stamp(near, props.temple, matrix);
    for (const matrix of extras.mosques) stamp(near, props.mosque, matrix);
    for (const matrix of extras.churches) stamp(near, props.church, matrix);
    yield;

    let boards = 0;
    let shelters = 0;
    let carts = 0;
    let parked = 0;
    // Cars and autos left at the kerb of side streets near the line.
    const parking = this.style.vehicles.filter(([t]) => !/bus|truck|bike|scooter/.test(t));
    const share = parking.reduce((a, [, w]) => a + w, 0);
    for (const road of this.chunkRoads.get(chunk) ?? []) {
      if (road.level) continue;
      const p = road.points;
      for (let i = 0; i + 1 < p.length / 3; i++) {
        const x = p[i * 3];
        const z = p[i * 3 + 2];
        const dx = p[i * 3 + 3] - x;
        const dz = p[i * 3 + 5] - z;
        const len = Math.hypot(dx, dz) || 1;
        const sx = -dz / len;
        const sz = dx / len;
        const side = rnd() < 0.5 ? -1 : 1;
        const roll = rnd();
        const n = this.nearest(x, z);
        if (!n) continue;
        const station = this.track.structure(n.s) !== 'tunnel' && this.nearStation(n.s, 60);
        const spot = (offset: number): [number, number] => [x + sx * (road.width / 2 + offset) * side, z + sz * (road.width / 2 + offset) * side];
        const clear = (px: number, pz: number) => !this.streets.onRoad(px, pz, 0.6) && !this.inBuilding(px, pz) && this.clearance(px, pz, this.nearest(px, pz) ?? n) > 4;
        // Yaw that turns a model's front (+z) towards the road.
        const facing = Math.atan2(-sx * side, -sz * side);
        if (road.c >= 4 && parked < 12 && n.d < this.detail.near + 40 && rnd() < 0.3 * this.detail.density) {
          const [px, pz] = spot(1.1);
          if (clear(px, pz)) {
            let pick = rnd() * share;
            const type = (parking.find(([, w]) => (pick -= w) <= 0) ?? parking[0])[0];
            const yaw = Math.atan2(dx, dz) + (rnd() < 0.5 ? Math.PI : 0);
            const palette = type === 'erickshaw' ? E_RICKSHAW : type === 'tempo' ? GOODS : PAINT;
            const colour = palette[Math.floor(rnd() * palette.length)];
            for (const part of props[type]) far.baked(part.geometry, placement(px, this.groundAt(px, pz) + 0.05, pz, yaw), colour);
            parked++;
          }
        }
        if (road.c <= 2 && boards < 2 && roll < 0.012) {
          const [bx, bz] = spot(7);
          if (clear(bx, bz)) {
            stamp(far, props.billboard, placement(bx, this.groundAt(bx, bz), bz, Math.atan2(dx, dz) + Math.PI + 0.35));
            boards++;
          }
        } else if (road.c <= 3 && station && shelters < 2 && roll < 0.1) {
          const [bx, bz] = spot(3.4);
          if (clear(bx, bz)) {
            stamp(far, props.bus_shelter, placement(bx, this.groundAt(bx, bz) + 0.2, bz, facing));
            shelters++;
          }
        } else if (road.c >= 3 && carts < (station ? 8 : 3) && roll < (station ? 0.14 : 0.03)) {
          const [bx, bz] = spot(1.4);
          if (clear(bx, bz)) {
            stamp(near, props.cart, placement(bx, this.groundAt(bx, bz) + 0.12, bz, facing + (rnd() - 0.5)));
            carts++;
          }
        }
      }
      yield;
    }
    return [...ads.values()];
  }

  private wires(points: number[]): THREE.LineSegments | null {
    if (!points.length) return null;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.computeBoundingSphere();
    return new THREE.LineSegments(geometry, this.wireMaterial);
  }

  /** Warm patches under the street lamps, shown at night. */
  private pools(spots: number[]): THREE.Mesh | null {
    if (!spots.length) return null;
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    for (let i = 0; i < spots.length; i += 4) {
      const [x, y, z, r] = spots.slice(i, i + 4);
      const base = position.length / 3;
      position.push(x - r, y, z - r, x - r, y, z + r, x + r, y, z + r, x + r, y, z - r);
      uv.push(0, 0, 0, 1, 1, 1, 1, 0);
      index.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(index);
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, this.poolMaterial);
    mesh.renderOrder = 2;
    return mesh;
  }

  dispose(): void {
    for (const material of this.billboards) {
      material.map?.dispose();
      material.dispose();
    }
    this.wireMaterial.dispose();
    for (const area of this.surfaces) area.mesh?.geometry.dispose();
  }
}

/** Rectangle of width w along `angle` and depth d, with positive area. */
function rectangle(x: number, z: number, w: number, d: number, angle: number): number[] {
  const ux = (Math.cos(angle) * w) / 2;
  const uz = (Math.sin(angle) * w) / 2;
  const vx = (-Math.sin(angle) * d) / 2;
  const vz = (Math.cos(angle) * d) / 2;
  return [x - ux - vx, z - uz - vz, x + ux - vx, z + uz - vz, x + ux + vx, z + uz + vz, x - ux + vx, z - uz + vz];
}

function bounds(ring: number[]): [number, number, number, number] {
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
  return [minX, minZ, maxX, maxZ];
}

function boxDistance([minX, minZ, maxX, maxZ]: [number, number, number, number], x: number, z: number): number {
  return Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
}

function gridKeys(ring: number[], size: number): number[] {
  const [minX, minZ, maxX, maxZ] = bounds(ring);
  const out: number[] = [];
  for (let x = Math.floor(minX / size); x <= Math.floor(maxX / size); x++) for (let z = Math.floor(minZ / size); z <= Math.floor(maxZ / size); z++) out.push(cellKey(x, z));
  return out;
}

const cellOf = (key: number): [number, number] => [Math.floor(key / 65536) - 32768, (key % 65536) - 32768];

/** Triangles of a ring, wound to face up. */
function triangulate(ring: number[]): [number, number, number][] {
  const contour: THREE.Vector2[] = [];
  for (let i = 0; i < ring.length; i += 2) contour.push(new THREE.Vector2(ring[i], ring[i + 1]));
  return THREE.ShapeUtils.triangulateShape(contour, []).map(([a, b, c]) => {
    const p = contour[a];
    const q = contour[b];
    const r = contour[c];
    const up = (q.y - p.y) * (r.x - p.x) - (q.x - p.x) * (r.y - p.y) > 0;
    return (up ? [a, b, c] : [a, c, b]) as [number, number, number];
  });
}

const PARK: [number, number, number] = [0.36, 0.55, 0.22];

/** Earth tones with patches of grass and paving. */
function groundColour(x: number, z: number, track: boolean): [number, number, number] {
  if (track) return [0.62, 0.58, 0.5];
  const noise = Math.sin(x * 0.031) * Math.cos(z * 0.047) + Math.sin((x + z) * 0.013) + 0.6 * Math.sin(x * 0.11 + Math.sin(z * 0.07)) * Math.sin(z * 0.09);
  if (noise > 0.95) return [0.38, 0.5, 0.22];
  if (noise < -0.55) return [0.5, 0.48, 0.46];
  return [0.74 + noise * 0.05, 0.58 + noise * 0.06, 0.4];
}

function ringDistance(ring: number[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const ax = ring[j];
    const az = ring[j + 1];
    const dx = ring[i] - ax;
    const dz = ring[i + 1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
