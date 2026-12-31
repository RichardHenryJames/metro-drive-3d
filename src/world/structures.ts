/** Track, viaduct, ramps and tunnels, built in chunks along the line. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import type { Assets } from './assets';
import { speedBoard, markerBoard } from './textures';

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

const tri = new THREE.Vector3();
const ab = new THREE.Vector3();
const ac = new THREE.Vector3();

/**
 * Sweeps a cross-section (lateral, height) along frames. The surface faces the left of the
 * profile's direction of travel; UVs are in metres / uvScale.
 */
export function sweep(frames: Frame[], profile: (f: Frame) => Profile, uvScale = 3): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const at = (f: Frame, p: [number, number]) => new THREE.Vector3(f.x + f.rx * p[0], f.y + p[1], f.z + f.rz * p[0]);
  for (let i = 0; i + 1 < frames.length; i++) {
    const f0 = frames[i];
    const f1 = frames[i + 1];
    const p0 = profile(f0);
    const p1 = profile(f1);
    let v = 0;
    for (let j = 0; j + 1 < p0.length; j++) {
      const du = p0[j + 1][1] - p0[j][1];
      const dl = p0[j + 1][0] - p0[j][0];
      const len = Math.hypot(du, dl);
      if (len < 1e-4) continue;
      const nl = -du / len;
      const nu = dl / len;
      const normal = new THREE.Vector3(f0.rx * nl, nu, f0.rz * nl);
      const a = at(f0, p0[j]);
      const b = at(f0, p0[j + 1]);
      const c = at(f1, p1[j + 1]);
      const d = at(f1, p1[j]);
      const u0 = f0.s / uvScale;
      const u1 = f1.s / uvScale;
      const v0 = v / uvScale;
      const v1 = (v + len) / uvScale;
      v += len;
      const quad: [THREE.Vector3, number, number][] = [[a, u0, v0], [b, u0, v1], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u1, v0]];
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      const flip = tri.crossVectors(ab, ac).dot(normal) < 0;
      const order = flip ? [0, 2, 1, 3, 5, 4] : [0, 1, 2, 3, 4, 5];
      for (const k of order) {
        const [vertex, u, w] = quad[k];
        positions.push(vertex.x, vertex.y, vertex.z);
        normals.push(normal.x, normal.y, normal.z);
        uvs.push(u, w);
      }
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

const box = new THREE.BoxGeometry(1, 1, 1);
box.userData.shared = true;

/** Half length of an underground station box; the bored tunnel starts beyond it. */
export const STATION_BOX = 80;

const mouthGeometry = new THREE.CircleGeometry(2.9, 32);
mouthGeometry.userData.shared = true;
const mouthMaterial = new THREE.MeshBasicMaterial({ color: 0x07090d, side: THREE.DoubleSide });

/** Darkness behind the other track's tunnel mouth, offset from a headwall in its local frame. */
export function mouth(wall: THREE.Object3D, x: number, z: number): THREE.Mesh {
  const disc = new THREE.Mesh(mouthGeometry, mouthMaterial);
  disc.position.set(x, 1.9, z).applyEuler(wall.rotation).add(wall.position);
  disc.rotation.copy(wall.rotation);
  return disc;
}

export class Structures {
  private readonly stationZones: [number, number][];
  private readonly boards = new Map<string, THREE.MeshStandardMaterial>();
  private readonly pierCap: THREE.Mesh[] = [];
  private readonly pierColumn: THREE.Mesh[] = [];
  private readonly track: Track;
  private readonly assets: Assets;
  private readonly detail: boolean;
  private portalWall?: THREE.Material;

  constructor(track: Track, assets: Assets, detail: boolean) {
    this.track = track;
    this.assets = assets;
    this.detail = detail;
    this.stationZones = track.stations.filter((st) => track.structure(st.s) === 'tunnel').map((st) => [st.s - STATION_BOX, st.s + STATION_BOX]);
    assets.pier.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      (mesh.parent?.name === 'pier_column' || mesh.name.startsWith('pier_column') ? this.pierColumn : this.pierCap).push(mesh);
    });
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

  build(s0: number, s1: number): THREE.Group {
    const group = new THREE.Group();
    const m = this.assets.materials;
    const track = this.track;
    const list = samples(s0, Math.min(s1, track.length), 4);
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, shadows = true) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    // Viaduct girder with parapets.
    for (const run of runs(list, (s) => track.structure(s) === 'elevated')) {
      const frames = run.map((s) => this.midFrame(s));
      add(
        sweep(frames, (f) => {
          const w = (f as Frame & { half: number }).half;
          return [
            [0, -2.45], [-1.6, -2.45], [-w + 0.3, -0.6], [-w, -0.45], [-w, 0.9], [-w + 0.22, 0.9], [-w + 0.22, -0.22],
            [w - 0.22, -0.22], [w - 0.22, 0.9], [w, 0.9], [w, -0.45], [w - 0.3, -0.6], [1.6, -2.45], [0, -2.45],
          ];
        }),
        m.concrete,
      );
      for (const side of [-1, 1]) {
        add(sweep(frames, (f) => {
          const x = side * ((f as Frame & { half: number }).half - 0.42);
          return side < 0 ? [[x - 0.1, 0.35], [x + 0.1, 0.35], [x + 0.1, 0.25]] : [[x - 0.1, 0.25], [x - 0.1, 0.35], [x + 0.1, 0.35]];
        }, 1), m.darkMetal, false);
      }
    }

    // Ramps and at-grade sections: a slab between retaining walls down to (or up to) the ground.
    for (const run of runs(list, (s) => track.structure(s) === 'grade')) {
      const frames = run.map((s) => this.midFrame(s));
      add(
        sweep(frames, (f) => {
          const w = (f as Frame & { half: number }).half;
          const ground = track.groundAt(f.s) - f.y;
          const bottom = Math.min(-1.2, ground - 0.8);
          const top = Math.max(0.9, ground + 0.6);
          return [[-w - 0.1, bottom], [-w - 0.1, top], [-w + 0.25, top], [-w + 0.25, -0.22], [w - 0.25, -0.22], [w - 0.25, top], [w + 0.1, top], [w + 0.1, bottom]];
        }),
        m.concrete,
      );
    }

    // Underground: a bored tube around this track, or a flat slab inside station boxes.
    const tunnel = (s: number) => track.structure(s) === 'tunnel';
    for (const run of runs(list, (s) => tunnel(s) && !this.inStationBox(s))) {
      const frames = run.map((s) => trackFrame(track, s));
      const ring: Profile = [];
      for (let k = 0; k <= 24; k++) {
        const a = -Math.PI / 2 + (k / 24) * Math.PI * 2;
        ring.push([Math.cos(a) * 2.9, 1.9 + Math.sin(a) * 2.9]);
      }
      add(sweep(frames, () => ring, 2.4), m.tunnel, false);
      add(sweep(frames, () => [[-2.3, -0.24], [2.3, -0.24]]), m.plinth, false);
      add(sweep(frames, () => [[2.2, -0.2], [2.2, 0.3], [1.7, 0.3], [1.7, -0.2]]), m.concrete, false);
      const lights = run.filter((s) => Math.floor(s / 12) !== Math.floor((s - 4) / 12)).map((s) => {
        const p = track.position(s, -2.72, 2.7);
        return placement(p.x, p.y, p.z, headingAt(track, s), 0.08, 0.12, 0.9);
      });
      group.add(instanced(box, m.tunnelLight, lights));
    }
    for (const run of runs(list, (s) => tunnel(s) && this.inStationBox(s))) {
      add(sweep(run.map((s) => this.midFrame(s)), (f) => {
        const w = (f as Frame & { half: number }).half + 2.2;
        return [[-w, -0.25], [w, -0.25]];
      }), m.plinth, false);
    }

    // Rails, plinths and third rail for both tracks.
    for (const opposite of [false, true]) {
      if (opposite && list.every((s) => tunnel(s) && !this.inStationBox(s))) continue;
      const frames = list.map((s) => trackFrame(track, s, opposite));
      for (const x of [-0.7175, 0.7175]) {
        add(sweep(frames, () => [[x - 0.19, -0.23], [x - 0.19, -0.16], [x + 0.19, -0.16], [x + 0.19, -0.23]]), m.plinth, false);
        add(sweep(frames, () => [[x - 0.036, -0.16], [x - 0.036, -0.01]]), m.railSide, false);
        add(sweep(frames, () => [[x + 0.036, -0.01], [x + 0.036, -0.16]]), m.railSide, false);
        add(sweep(frames, () => [[x - 0.036, -0.01], [x - 0.02, 0], [x + 0.02, 0], [x + 0.036, -0.01]]), m.rail, false);
      }
      const side = opposite ? -1.45 : 1.45;
      add(sweep(frames, () => [[side - 0.07, -0.05], [side - 0.07, 0.06], [side + 0.07, 0.06], [side + 0.07, -0.05]], 1), m.thirdRail, false);
      if (this.detail) {
        const fasteners: THREE.Matrix4[] = [];
        for (let s = s0; s < Math.min(s1, track.length); s += 0.65) {
          const heading = headingAt(track, s);
          for (const x of [-0.7175, 0.7175]) {
            const f = trackFrame(track, s, opposite);
            fasteners.push(placement(f.x + f.rx * x, f.y - 0.155, f.z + f.rz * x, heading, 0.3, 0.02, 0.14));
          }
        }
        group.add(instanced(box, m.fastener, fasteners));
      }
    }

    this.piers(group, s0, s1);
    this.portals(group, list);
    this.lineside(group, s0, s1);
    return group;
  }

  private piers(group: THREE.Group, s0: number, s1: number): void {
    const track = this.track;
    const caps: THREE.Matrix4[] = [];
    const columns: THREE.Matrix4[] = [];
    for (let s = Math.ceil(s0 / 30) * 30; s < Math.min(s1, track.length); s += 30) {
      if (track.structure(s) !== 'elevated') continue;
      const f = this.midFrame(s);
      const ground = track.groundAt(s);
      const heading = headingAt(track, s);
      const capTop = f.y - 2.45;
      const height = capTop - 1.5 - ground;
      if (height < 1) continue;
      caps.push(placement(f.x, capTop, f.z, heading, f.half / 4.45, 1, 1));
      columns.push(placement(f.x, capTop - 1.5, f.z, heading, 1.05, height + 0.3, 1.05));
    }
    if (!caps.length) return;
    for (const mesh of this.pierCap) group.add(instanced(mesh.geometry, this.assets.materials.pierConcrete, caps, true));
    for (const mesh of this.pierColumn) group.add(instanced(mesh.geometry, this.assets.materials.pierConcrete, columns, true));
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
      for (const x of [-gap / 2, gap / 2]) {
        const hole = new THREE.Path();
        hole.absarc(x, 1.9, 2.85, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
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
      material = new THREE.MeshStandardMaterial({ map: make(), roughness: 0.5, emissive: 0xffffff, emissiveMap: make(), emissiveIntensity: 0.25 });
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
    const post = new THREE.Mesh(box, this.assets.materials.darkMetal);
    const base = track.position(s, lateral, height / 2 - 0.2);
    post.position.set(base.x, base.y, base.z);
    post.scale.set(0.06, height - 0.2, 0.06);
    group.add(post);
  }

  private lineside(group: THREE.Group, s0: number, s1: number): void {
    const track = this.track;
    for (let s = s0; s < Math.min(s1, track.length); s += track.step) {
      const limit = track.speedLimit(s);
      if (limit !== track.speedLimit(s - track.step)) this.sign(group, s, -2, 1.9, 0.75, this.board(`v${limit}`, () => speedBoard(limit)));
    }
    for (const st of track.stations) {
      const stop = track.stopPoint(st.index);
      if (stop >= s0 && stop < s1) this.sign(group, stop + 0.6, st.side === 'L' ? 1.85 : -1.85, 1.6, 0.55, this.board('stop', () => markerBoard('S', '#1d4fa3')));
    }
  }
}
