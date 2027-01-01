/** Track, viaduct, ramps and tunnels, built in chunks along the line. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Track } from '../line/Track';
import { platformHalf, TUNNEL_WIRE_HEIGHT, WIRE_HEIGHT } from '../train/layout';
import type { Assets } from './assets';
import { Builder, LIT, MATTE, METAL, SATIN, uberMaterial } from './batch';
import { markerBoard, speedBoard } from './textures';

export interface Frame {
  x: number;
  y: number;
  z: number;
  /** Unit vector to the right of travel. */
  rx: number;
  rz: number;
  s: number;
}

export type Profile = [number, number][];

export function trackFrame(track: Track, s: number, opposite = false): Frame {
  const p = opposite ? track.opposite(s) : track.position(s);
  const t = track.tangent(s);
  return { x: p.x, y: p.y, z: p.z, rx: -t.z, rz: t.x, s };
}

export function samples(s0: number, s1: number, step: number): number[] {
  const out: number[] = [];
  for (let s = s0; s < s1 - 0.01; s += step) out.push(s);
  out.push(s1);
  return out;
}

/**
 * Sweeps a cross-section (lateral, height) along frames. The surface faces the left of the
 * profile's direction of travel; UVs are in metres / uvScale.
 */
export function sweep(frames: Frame[], profile: (f: Frame) => Profile, uvScale = 3): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  for (let i = 0; i + 1 < frames.length; i++) {
    const f0 = frames[i];
    const f1 = frames[i + 1];
    const p0 = profile(f0);
    const p1 = profile(f1);
    const u0 = f0.s / uvScale;
    const u1 = f1.s / uvScale;
    let v = 0;
    for (let j = 0; j + 1 < p0.length; j++) {
      const du = p0[j + 1][1] - p0[j][1];
      const dl = p0[j + 1][0] - p0[j][0];
      const len = Math.hypot(du, dl);
      if (len < 1e-4) continue;
      const nl = -du / len;
      const nu = dl / len;
      const nx = f0.rx * nl;
      const nz = f0.rz * nl;
      const ax = f0.x + f0.rx * p0[j][0];
      const ay = f0.y + p0[j][1];
      const az = f0.z + f0.rz * p0[j][0];
      const bx = f0.x + f0.rx * p0[j + 1][0];
      const by = f0.y + p0[j + 1][1];
      const bz = f0.z + f0.rz * p0[j + 1][0];
      const cx = f1.x + f1.rx * p1[j + 1][0];
      const cy = f1.y + p1[j + 1][1];
      const cz = f1.z + f1.rz * p1[j + 1][0];
      const dx = f1.x + f1.rx * p1[j][0];
      const dy = f1.y + p1[j][1];
      const dz = f1.z + f1.rz * p1[j][0];
      const v0 = v / uvScale;
      const v1 = (v + len) / uvScale;
      v += len;
      // Wind the triangles so they face the profile normal.
      const ex = bx - ax;
      const ey = by - ay;
      const ez = bz - az;
      const gx = cx - ax;
      const gy = cy - ay;
      const gz = cz - az;
      const flip = (ey * gz - ez * gy) * nx + (ez * gx - ex * gz) * nu + (ex * gy - ey * gx) * nz < 0;
      if (flip) {
        positions.push(ax, ay, az, cx, cy, cz, bx, by, bz, ax, ay, az, dx, dy, dz, cx, cy, cz);
        uvs.push(u0, v0, u1, v1, u0, v1, u0, v0, u1, v0, u1, v1);
      } else {
        positions.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
        uvs.push(u0, v0, u0, v1, u1, v1, u0, v0, u1, v1, u1, v0);
      }
      for (let k = 0; k < 6; k++) normals.push(nx, nu, nz);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geometry;
}

/** Contiguous runs of samples satisfying a predicate, overlapping by one sample at the ends. */
function runs(list: number[], test: (s: number) => boolean): number[][] {
  const out: number[][] = [];
  let current: number[] = [];
  list.forEach((s, i) => {
    if (test(s)) {
      if (!current.length && i > 0) current.push(list[i - 1]);
      current.push(s);
    } else if (current.length) {
      out.push(current);
      current = [];
    }
  });
  if (current.length) out.push(current);
  return out.filter((r) => r.length > 1);
}

export function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, matrices: THREE.Matrix4[], shadows = false): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.castShadow = shadows;
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export function placement(x: number, y: number, z: number, heading: number, sx = 1, sy = 1, sz = 1): THREE.Matrix4 {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading),
    new THREE.Vector3(sx, sy, sz),
  );
}

/** Yaw that turns a model's +Z (its forward axis) along the track at s. */
export function headingAt(track: Track, s: number): number {
  const t = track.tangent(s);
  return Math.atan2(t.x, t.z);
}

/** Half length of an underground station box; the bored tunnel starts beyond it. */
export const stationBox = (track: Track) => Math.max(80, track.trainLength / 2 + 14);

const mouthGeometry = new THREE.CircleGeometry(2.9, 32);
mouthGeometry.userData.shared = true;
const mouthMaterial = new THREE.MeshBasicMaterial({ color: 0x07090d, side: THREE.DoubleSide });

/** Tunnel openings for both tracks in a wall centred between them, merged where the tracks are close. */
export function boreHoles(gap: number, r = 2.85): THREE.Path[] {
  const half = gap / 2;
  if (half > r) return [-half, half].map((x) => new THREE.Path().absarc(x, 1.9, r, 0, Math.PI * 2, true));
  const a = Math.acos(half / r);
  return [new THREE.Path().absarc(half, 1.9, r, a - Math.PI, Math.PI - a, false).absarc(-half, 1.9, r, a, 2 * Math.PI - a, false)];
}

/** Darkness behind the other track's tunnel mouth, offset from a headwall in its local frame. */
export function mouth(wall: THREE.Object3D, x: number, z: number): THREE.Mesh {
  const disc = new THREE.Mesh(Math.abs(x) < 2.9 ? clippedMouth(Math.abs(x)) : mouthGeometry, mouthMaterial);
  disc.position.set(x, 1.9, z).applyEuler(wall.rotation).add(wall.position);
  disc.rotation.copy(wall.rotation);
  return disc;
}

/** Keeps the darkness off this track's tunnel when the two openings overlap. */
function clippedMouth(reach: number): THREE.ShapeGeometry {
  const points = Array.from({ length: 33 }, (_, i) => new THREE.Vector2(Math.min(2.9 * Math.cos((i / 16) * Math.PI), reach), 2.9 * Math.sin((i / 16) * Math.PI)));
  return new THREE.ShapeGeometry(new THREE.Shape(points));
}

/** Spacing of the overhead line masts. */
const SPAN = 40;

export class Structures {
  private readonly stationZones: [number, number][];
  private readonly boards = new Map<string, THREE.MeshStandardMaterial>();
  private readonly track: Track;
  private readonly assets: Assets;
  private portalWall?: THREE.Material;
  private readonly wireMaterial = new THREE.LineBasicMaterial({ color: 0x1f2022 });

  constructor(track: Track, assets: Assets) {
    this.track = track;
    this.assets = assets;
    const box = stationBox(track);
    this.stationZones = track.stations.filter((st) => track.structure(st.s) === 'tunnel').map((st) => [st.s - box, st.s + box]);
  }

  private inStationBox(s: number): boolean {
    return this.stationZones.some(([a, b]) => s > a && s < b);
  }

  private midFrame(s: number): Frame & { half: number } {
    const f = trackFrame(this.track, s);
    const o = this.track.opposite(s);
    const gap = Math.hypot(o.x - f.x, o.z - f.z);
    return { ...f, x: (f.x + o.x) / 2, z: (f.z + o.z) / 2, half: gap / 2 + 2.35 };
  }

  *build(group: THREE.Group, s0: number, s1: number): Generator<void, void, void> {
    const m = this.assets.materials;
    const track = this.track;
    const list = samples(s0, Math.min(s1, track.length), 4);
    const concrete: THREE.BufferGeometry[] = [];
    const plinth: THREE.BufferGeometry[] = [];
    const tunnelShell: THREE.BufferGeometry[] = [];
    const metal = new Builder();
    const add = (geometry: THREE.BufferGeometry | null, material: THREE.Material, shadows: boolean) => {
      if (!geometry) return;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    this.girder(list, concrete, metal);
    yield;
    this.grade(list, concrete);
    yield;
    this.tunnels(list, tunnelShell, plinth, concrete, metal);
    yield;
    for (const opposite of [false, true]) {
      yield* this.rails(list, s0, s1, opposite, plinth, metal);
    }
    this.piers(s0, s1, concrete);
    yield;
    this.lineside(s0, s1, metal);
    this.signs(group, s0, s1);
    this.portals(group, list);
    yield;
    if (track.overhead) {
      const wires: number[] = [];
      this.catenary(s0, Math.min(s1, track.length), metal, wires);
      if (wires.length) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
        geometry.computeBoundingSphere();
        group.add(new THREE.LineSegments(geometry, this.wireMaterial));
      }
      yield;
    }
    add(mergeAll(concrete), m.concrete, true);
    yield;
    add(mergeAll(plinth), m.plinth, false);
    add(mergeAll(tunnelShell), m.tunnel, false);
    add(metal.build(), uberMaterial(), false);
  }

  /** Viaduct girder with parapets and cable trays. */
  private girder(list: number[], concrete: THREE.BufferGeometry[], metal: Builder): void {
    for (const run of runs(list, (s) => this.track.structure(s) === 'elevated')) {
      const frames = run.map((s) => this.midFrame(s));
      concrete.push(
        sweep(frames, (f) => {
          const w = (f as Frame & { half: number }).half;
          return [
            [0, -2.45], [-1.6, -2.45], [-w + 0.3, -0.6], [-w, -0.45], [-w, 0.9], [-w + 0.22, 0.9], [-w + 0.22, -0.22],
            [w - 0.22, -0.22], [w - 0.22, 0.9], [w, 0.9], [w, -0.45], [w - 0.3, -0.6], [1.6, -2.45], [0, -2.45],
          ];
        }),
      );
      for (const side of [-1, 1]) {
        metal.paint(0x3a3c40, METAL).geometry(sweep(frames, (f) => {
          const x = side * ((f as Frame & { half: number }).half - 0.42);
          return side < 0 ? [[x - 0.1, 0.35], [x + 0.1, 0.35], [x + 0.1, 0.25]] : [[x - 0.1, 0.25], [x - 0.1, 0.35], [x + 0.1, 0.35]];
        }, 1));
      }
    }
  }

  /** Ramps and at-grade sections: a slab between retaining walls down to (or up to) the ground. */
  private grade(list: number[], concrete: THREE.BufferGeometry[]): void {
    for (const run of runs(list, (s) => this.track.structure(s) === 'grade')) {
      const frames = run.map((s) => this.midFrame(s));
      concrete.push(
        sweep(frames, (f) => {
          const w = (f as Frame & { half: number }).half;
          const ground = this.track.groundAt(f.s) - f.y;
          const bottom = Math.min(-1.2, ground - 0.8);
          const top = Math.max(0.9, ground + 0.6);
          return [[-w - 0.1, bottom], [-w - 0.1, top], [-w + 0.25, top], [-w + 0.25, -0.22], [w - 0.25, -0.22], [w - 0.25, top], [w + 0.1, top], [w + 0.1, bottom]];
        }),
      );
    }
  }

  /** A bored tube around this track, or a flat slab inside station boxes. */
  private tunnels(list: number[], shell: THREE.BufferGeometry[], plinth: THREE.BufferGeometry[], concrete: THREE.BufferGeometry[], metal: Builder): void {
    const track = this.track;
    const tunnel = (s: number) => track.structure(s) === 'tunnel';
    for (const run of runs(list, (s) => tunnel(s) && !this.inStationBox(s))) {
      const frames = run.map((s) => trackFrame(track, s));
      const ring: Profile = [];
      for (let k = 0; k <= 24; k++) {
        const a = -Math.PI / 2 + (k / 24) * Math.PI * 2;
        ring.push([Math.cos(a) * 2.9, 1.9 + Math.sin(a) * 2.9]);
      }
      shell.push(sweep(frames, () => ring, 2.4));
      plinth.push(sweep(frames, () => [[-2.3, -0.24], [2.3, -0.24]]));
      concrete.push(sweep(frames, () => [[2.2, -0.2], [2.2, 0.3], [1.7, 0.3], [1.7, -0.2]]));
      const [a, b] = [run[0], run[run.length - 1]];
      for (let s = Math.ceil(a / 8) * 8; s < b; s += 8) {
        const heading = headingAt(track, s);
        const lamp = track.position(s, -2.72, 2.7);
        metal.paint(0xfff1cf, LIT).box(lamp.x, lamp.y, lamp.z, 0.08, 0.12, 0.9, heading, 'none');
      }
      // Cable brackets on the walls make the speed felt in the dark.
      for (let s = Math.ceil(a / 3) * 3; s < b; s += 3) {
        const heading = headingAt(track, s);
        const p = track.position(s, 2.74, 1.9);
        metal.paint(0x55585e, METAL).box(p.x, p.y, p.z, 0.16, 0.6, 0.08, heading, 'none');
      }
      for (const [lateral, height] of [[2.66, 2.15], [2.66, 1.7]]) metal.paint(0x1c1d20, SATIN).geometry(sweep(frames, () => [[lateral, height + 0.06], [lateral, height - 0.06]], 1));
    }
    for (const run of runs(list, (s) => tunnel(s) && this.inStationBox(s))) {
      plinth.push(sweep(run.map((s) => this.midFrame(s)), (f) => {
        const w = (f as Frame & { half: number }).half + 2.2;
        return [[-w, -0.25], [w, -0.25]];
      }));
    }
  }

  /** Rails on their plinths with fastenings, and the conductor rail. */
  private *rails(list: number[], s0: number, s1: number, opposite: boolean, plinth: THREE.BufferGeometry[], metal: Builder): Generator<void, void, void> {
    const track = this.track;
    if (opposite && list.every((s) => track.structure(s) === 'tunnel' && !this.inStationBox(s))) return;
    const frames = list.map((s) => trackFrame(track, s, opposite));
    const offset = track.gauge / 2;
    for (const x of [-offset, offset]) {
      plinth.push(sweep(frames, () => [[x - 0.19, -0.23], [x - 0.19, -0.16], [x + 0.19, -0.16], [x + 0.19, -0.23]]));
      metal.paint(0x5d4638, [0.7, 0.6, 0, 0]).geometry(sweep(frames, () => [[x - 0.036, -0.16], [x - 0.036, -0.01]]));
      metal.geometry(sweep(frames, () => [[x + 0.036, -0.01], [x + 0.036, -0.16]]));
      // The running surface polished bright by the wheels.
      metal.paint(0xb8bcc2, [0.25, 0.95, 0, 0]).geometry(sweep(frames, () => [[x - 0.036, -0.01], [x - 0.02, 0], [x + 0.02, 0], [x + 0.036, -0.01]]));
      yield;
    }
    if (!track.overhead) {
      const side = opposite ? -offset - 0.73 : offset + 0.73;
      metal.paint(0xd9a400, SATIN).geometry(sweep(frames, () => [[side - 0.07, -0.05], [side - 0.07, 0.06], [side + 0.07, 0.06], [side + 0.07, -0.05]], 1));
    }
    const end = Math.min(s1, track.length);
    metal.paint(0x39383a, [0.55, 0.7, 0, 0]);
    for (let s = Math.ceil(s0 / 0.65) * 0.65; s < end; s += 0.65) {
      const t = track.tangent(s);
      const p = opposite ? track.opposite(s) : track.position(s);
      for (const x of [-offset, offset]) {
        const cx = p.x - t.z * x;
        const cz = p.z + t.x * x;
        fastener(metal, cx, p.y - 0.14, cz, t.x, t.z);
      }
    }
    yield;
  }

  private piers(s0: number, s1: number, concrete: THREE.BufferGeometry[]): void {
    const track = this.track;
    const parts: { mesh: THREE.Mesh; column: boolean }[] = [];
    this.assets.pier.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) parts.push({ mesh, column: mesh.parent?.name === 'pier_column' || mesh.name.startsWith('pier_column') });
    });
    for (let s = Math.ceil(s0 / 30) * 30; s < Math.min(s1, track.length); s += 30) {
      if (track.structure(s) !== 'elevated') continue;
      const f = this.midFrame(s);
      const ground = track.groundAt(s);
      const heading = headingAt(track, s);
      const capTop = f.y - 2.45;
      const height = capTop - 1.5 - ground;
      if (height < 1) continue;
      const cap = placement(f.x, capTop, f.z, heading, f.half / 4.45, 1, 1);
      const column = placement(f.x, capTop - 1.5, f.z, heading, 1.05, height + 0.3, 1.05);
      for (const part of parts) {
        const geometry = part.mesh.geometry.index ? part.mesh.geometry.toNonIndexed() : part.mesh.geometry.clone();
        geometry.applyMatrix4(part.column ? column : cap);
        if (!geometry.attributes.uv) geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
        concrete.push(geometry);
      }
    }
  }

  /** Posts, joints and chainage markers close to the line, so speed is visible. */
  private lineside(s0: number, s1: number, metal: Builder): void {
    const track = this.track;
    const end = Math.min(s1, track.length);
    for (let s = Math.ceil(s0 / 2.5) * 2.5; s < end; s += 2.5) {
      if (track.structure(s) !== 'elevated') continue;
      const f = this.midFrame(s);
      const heading = headingAt(track, s);
      for (const side of [-1, 1]) {
        const lateral = side * (f.half - 0.235);
        // Vertical joints between parapet panels.
        metal.paint(0x77736b, MATTE).box(f.x + f.rx * lateral, f.y + 0.32, f.z + f.rz * lateral, 0.02, 1.08, 0.07, heading);
      }
      if (Math.abs(s % 20) < 1.2) {
        for (const side of [-1, 1]) {
          const lateral = side * (f.half - 0.1);
          const x = f.x + f.rx * lateral;
          const z = f.z + f.rz * lateral;
          // Kept below the windows' eye line so they streak past without blocking the view.
          metal.paint(0x8a9096, METAL).box(x, f.y + 1.42, z, 0.06, 1.04, 0.06, heading);
          metal.paint(0xd8dbdd, SATIN).box(x, f.y + 1.98, z, 0.12, 0.09, 0.2, heading, 'none');
        }
      }
    }
    for (let s = Math.ceil(s0 / 100) * 100; s < end; s += 100) {
      const p = track.position(s, -track.gauge / 2 - 0.9, 0.25);
      const heading = headingAt(track, s);
      metal.paint(0x22262a, MATTE).box(p.x, p.y - 0.1, p.z, 0.08, 0.6, 0.08, heading);
      metal.paint(0xf2c200, SATIN).box(p.x, p.y + 0.3, p.z, 0.32, 0.22, 0.04, heading, 'none');
    }
  }

  /**
   * 25 kV overhead equipment: a staggered contact wire hung from a sagging messenger on
   * masts with cantilevers in the open, and a rigid conductor rail in tunnels.
   */
  private catenary(s0: number, s1: number, metal: Builder, wires: number[]): void {
    const track = this.track;
    const half = platformHalf(track.cars);
    const atStation = (s: number) => track.stations.some((st) => Math.abs(st.s - s) < half + 4);
    const line = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => wires.push(a.x, a.y, a.z, b.x, b.y, b.z);
    // Zigzags 0.2 m either side so the pantograph wears evenly.
    const stagger = (s: number) => 0.2 * (1 - 2 * Math.abs((((s / SPAN) % 2) + 2) % 2 - 1));
    for (const opposite of [false, true]) {
      const at = (s: number, lateral: number, height: number) => {
        const f = trackFrame(track, s, opposite);
        return { x: f.x + f.rx * lateral, y: f.y + height, z: f.z + f.rz * lateral };
      };
      for (let s = Math.ceil(s0 / 5) * 5; s < s1; s += 5) {
        const a = s;
        const b = s + 5;
        if (track.structure(a) === 'tunnel' && track.structure(b) === 'tunnel') {
          // Rigid conductor with hangers to the roof.
          const p = at(a, 0, TUNNEL_WIRE_HEIGHT + 0.03);
          const q = at(b, 0, TUNNEL_WIRE_HEIGHT + 0.03);
          metal.paint(0x8c9095, METAL).strut(p.x, p.y, p.z, q.x, q.y, q.z, 0.09);
          if (a % 10 === 0) {
            const top = at(a, 0, TUNNEL_WIRE_HEIGHT + 0.3);
            metal.paint(0x55585e, METAL).strut(p.x, p.y, p.z, top.x, top.y, top.z, 0.06);
          }
          continue;
        }
        const h = (x: number) => (track.structure(x) === 'tunnel' ? TUNNEL_WIRE_HEIGHT : WIRE_HEIGHT);
        const sag = (x: number) => {
          const t = (((x % SPAN) + SPAN) % SPAN) / SPAN;
          return h(x) + 1.05 - 0.6 * 4 * t * (1 - t);
        };
        const contactA = at(a, stagger(a), h(a));
        const contactB = at(b, stagger(b), h(b));
        line(contactA, contactB);
        if (track.structure(a) === 'tunnel' || track.structure(b) === 'tunnel') continue;
        const messengerA = at(a, stagger(a) * 0.5, sag(a));
        line(messengerA, at(b, stagger(b) * 0.5, sag(b)));
        if (a % SPAN !== 0) line(messengerA, contactA);
      }
      for (let s = Math.ceil(s0 / SPAN) * SPAN; s < s1; s += SPAN) {
        if (track.structure(s) === 'tunnel' || atStation(s)) continue;
        const mid = this.midFrame(s);
        const f = trackFrame(track, s, opposite);
        // Outer edge of the deck on this track's side.
        const side = Math.sign((f.x - mid.x) * f.rx + (f.z - mid.z) * f.rz) || (opposite ? 1 : -1);
        const foot = { x: mid.x + mid.rx * side * (mid.half - 0.2), y: f.y - 0.2, z: mid.z + mid.rz * side * (mid.half - 0.2) };
        const top = { ...foot, y: f.y + WIRE_HEIGHT + 1.55 };
        metal.paint(0x8f9ca5, METAL).strut(foot.x, foot.y, foot.z, top.x, top.y, top.z, 0.18);
        metal.box(foot.x, foot.y + 0.15, foot.z, 0.34, 0.3, 0.34);
        const arm = at(s, stagger(s) * 0.5, WIRE_HEIGHT + 1.05);
        const tie = at(s, stagger(s), WIRE_HEIGHT + 0.05);
        const low = { ...foot, y: f.y + WIRE_HEIGHT + 0.3 };
        metal.paint(0xaab3ba, METAL);
        metal.strut(top.x, top.y - 0.45, top.z, arm.x, arm.y + 0.08, arm.z, 0.07);
        metal.strut(low.x, low.y, low.z, arm.x, arm.y, arm.z, 0.07);
        metal.strut(low.x, low.y - 0.1, low.z, tie.x, tie.y + 0.06, tie.z, 0.045);
        metal.paint(0x8b3a2a, SATIN).box(foot.x + (arm.x - foot.x) * 0.1, f.y + WIRE_HEIGHT + 0.5, foot.z + (arm.z - foot.z) * 0.1, 0.12, 0.22, 0.12, 0, 'none');
      }
    }
  }

  private signs(group: THREE.Group, s0: number, s1: number): void {
    const track = this.track;
    for (let s = s0; s < Math.min(s1, track.length); s += track.step) {
      const limit = track.speedLimit(s);
      if (limit !== track.speedLimit(s - track.step) && this.holds(s, limit)) this.sign(group, s, -2, 1.9, 0.75, this.board(`v${limit}`, () => speedBoard(limit)));
    }
    for (const st of track.stations) {
      const stop = track.stopPoint(st.index);
      if (stop >= s0 && stop < s1) this.sign(group, stop + 0.6, st.side === 'L' ? 1.85 : -1.85, 1.6, 0.55, this.board('stop', () => markerBoard('S', '#1d4fa3')));
    }
  }

  /** Curve transitions step the limit every few metres; only the value that lasts gets a board. */
  private holds(s: number, limit: number): boolean {
    for (let d = this.track.step; d <= 60; d += this.track.step) if (this.track.speedLimit(s + d) !== limit) return false;
    return true;
  }

  /** Wall with round openings where an open cutting turns into a bored tunnel. */
  private portals(group: THREE.Group, list: number[]): void {
    const track = this.track;
    for (let i = 1; i < list.length; i++) {
      const a = track.structure(list[i - 1]) === 'tunnel';
      const b = track.structure(list[i]) === 'tunnel';
      if (a === b || this.inStationBox(list[i])) continue;
      const s = list[i];
      const f = this.midFrame(s);
      const gap = (f.half - 2.35) * 2;
      const shape = new THREE.Shape();
      shape.moveTo(-f.half - 1, -1);
      shape.lineTo(f.half + 1, -1);
      shape.lineTo(f.half + 1, 7.5);
      shape.lineTo(-f.half - 1, 7.5);
      for (const hole of boreHoles(gap)) shape.holes.push(hole);
      this.portalWall ??= Object.assign(this.assets.materials.concrete.clone(), { side: THREE.DoubleSide });
      const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape, 32), this.portalWall);
      wall.position.set(f.x, f.y, f.z);
      wall.rotation.y = headingAt(track, s);
      wall.receiveShadow = true;
      group.add(wall);
      // Entering the tunnel, the other track's mouth must look dark rather than show the sky.
      if (b) group.add(mouth(wall, -gap / 2, 0.6));
    }
  }

  private board(key: string, make: () => THREE.Texture): THREE.MeshStandardMaterial {
    let material = this.boards.get(key);
    if (!material) {
      const map = make();
      material = new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.25 });
      this.boards.set(key, material);
    }
    return material;
  }

  private sign(group: THREE.Group, s: number, lateral: number, height: number, size: number, material: THREE.Material): void {
    const track = this.track;
    const heading = headingAt(track, s) + Math.PI;
    const p = track.position(s, lateral, height);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
    face.position.set(p.x, p.y, p.z);
    face.rotation.y = heading;
    group.add(face);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, height - 0.2, 0.06), this.assets.materials.darkMetal);
    const base = track.position(s, lateral, height / 2 - 0.2);
    post.position.set(base.x, base.y, base.z);
    group.add(post);
  }

  dispose(): void {
    this.wireMaterial.dispose();
    for (const material of this.boards.values()) {
      material.map?.dispose();
      material.dispose();
    }
  }
}

/** A rail fastening: just the faces seen from the cab and the windows. */
function fastener(builder: Builder, x: number, y: number, z: number, tx: number, tz: number): void {
  const along = 0.07;
  const across = 0.15;
  const ax = tx * along;
  const az = tz * along;
  const bx = -tz * across;
  const bz = tx * across;
  const top = y + 0.025;
  builder.quad(x - ax - bx, top, z - az - bz, x - ax + bx, top, z - az + bz, x + ax + bx, top, z + az + bz, x + ax - bx, top, z + az - bz);
  builder.quad(x - ax - bx, y, z - az - bz, x - ax + bx, y, z - az + bz, x - ax + bx, top, z - az + bz, x - ax - bx, top, z - az - bz);
}

function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (!list.length) return null;
  const merged = list.length > 1 ? mergeGeometries(list) : list[0];
  if (list.length > 1) for (const g of list) g.dispose();
  merged?.computeBoundingSphere();
  return merged;
}
