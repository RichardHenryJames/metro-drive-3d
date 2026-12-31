/** Stations: platform modules, concourse, name boards, departure signal and passengers. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Track, TrackStation } from '../line/Track';
import type { Assets, Prop } from './assets';
import { headingAt, mouth, placement, STATION_BOX } from './structures';
import { advert, seeded, stationSign } from './textures';

const PLATFORM_Y = 1.12;
const MODULES = 9;
/** Door positions along each car (metres ahead of the car centre), front car first. */
export const DOOR_OFFSETS = [
  [6.6, 1.9, -2.8, -7.75],
  [7.75, 2.6, -2.6, -7.75],
  [7.75, 2.6, -2.6, -7.75],
  [7.75, 2.6, -2.6, -7.75],
  [7.75, 2.6, -2.6, -7.75],
  [-6.6, -1.9, 2.8, 7.75],
];

type PersonState = 'waiting' | 'boarding' | 'alighting' | 'gone';

interface Person {
  s: number;
  lateral: number;
  model: number;
  index: number;
  state: PersonState;
  targetS: number;
  targetLateral: number;
  delay: number;
  speed: number;
  heading: number;
}

const SHIRTS = [0xc0392b, 0x2e86c1, 0xf1c40f, 0x27ae60, 0x8e44ad, 0xecf0f1, 0x2c3e50, 0xe67e22, 0x16a085, 0xd35480];

/** Passengers as instanced meshes (one per model part). */
export class Crowd {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[][];
  readonly people: Person[] = [];
  private readonly track: Track;
  private readonly dirty = new Set<number>();

  constructor(track: Track, models: Prop[], capacity: number) {
    this.track = track;
    this.meshes = models.map((parts) =>
      parts.map((part) => {
        const mesh = new THREE.InstancedMesh(part.geometry, part.tint ? part.material.clone() : part.material, capacity);
        mesh.count = 0;
        mesh.frustumCulled = false;
        mesh.castShadow = false;
        this.group.add(mesh);
        return mesh;
      }),
    );
  }

  add(p: Omit<Person, 'index' | 'heading'>, shirt: number): Person {
    const set = this.meshes[p.model];
    const index = set[0].count;
    const color = new THREE.Color(shirt);
    for (const mesh of set) {
      if (index >= mesh.instanceMatrix.count) return { ...p, index: -1, heading: 0 };
      mesh.count = index + 1;
      if ((mesh.material as THREE.MeshStandardMaterial).name === 'tint') mesh.setColorAt(index, color);
    }
    const person = { ...p, index, heading: 0 };
    this.people.push(person);
    this.place(person);
    return person;
  }

  private place(p: Person): void {
    const pos = this.track.position(p.s, p.lateral, PLATFORM_Y);
    const scale = p.state === 'gone' ? 0 : 1;
    const matrix = placement(pos.x, pos.y, pos.z, p.heading, scale, scale, scale);
    for (const mesh of this.meshes[p.model]) mesh.setMatrixAt(p.index, matrix);
    this.dirty.add(p.model);
  }

  /** Passengers on the platform walk to the doors while others get off. */
  exchange(front: number, side: 'L' | 'R', seconds: number): void {
    const edge = side === 'L' ? -1.45 : 1.45;
    const outer = side === 'L' ? -1 : 1;
    const doors: number[] = [];
    DOOR_OFFSETS.forEach((offsets, car) => offsets.forEach((o) => doors.push(front - 11 - car * 22 + o)));
    const nearest = (s: number) => doors.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
    for (const p of this.people) {
      if (p.state !== 'waiting' || Math.sign(p.lateral) !== outer || Math.abs(p.lateral) > 6) continue;
      p.state = 'boarding';
      p.targetS = nearest(p.s) + (Math.random() - 0.5) * 0.8;
      p.targetLateral = edge;
      p.delay = Math.random() * seconds * 0.55;
      p.speed = Math.max(1, p.speed);
    }
    for (let i = 0; i < 16; i++) {
      const s = doors[Math.floor(Math.random() * doors.length)];
      this.add(
        {
          s, lateral: edge, model: i % 2, state: 'alighting', targetS: s + (Math.random() - 0.5) * 14,
          targetLateral: outer * (4.6 + Math.random()), delay: Math.random() * seconds * 0.4, speed: 1 + Math.random() * 0.5,
        },
        SHIRTS[Math.floor(Math.random() * SHIRTS.length)],
      );
    }
  }

  update(dt: number): void {
    for (const p of this.people) {
      if (p.state !== 'boarding' && p.state !== 'alighting') continue;
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      const ds = p.targetS - p.s;
      const dl = p.targetLateral - p.lateral;
      const d = Math.hypot(ds, dl);
      if (d < 0.15) {
        p.state = 'gone';
      } else {
        const move = Math.min(d, p.speed * dt);
        p.s += (ds / d) * move;
        p.lateral += (dl / d) * move;
        const track = headingAt(this.track, p.s);
        p.heading = track + Math.atan2(-dl, ds) + Math.sin(p.s * 9) * 0.05;
      }
      this.place(p);
    }
    for (const model of this.dirty) for (const mesh of this.meshes[model]) mesh.instanceMatrix.needsUpdate = true;
    this.dirty.clear();
  }
}

export interface StationView {
  station: TrackStation;
  group: THREE.Group;
  crowd: Crowd;
  setSignal(green: boolean): void;
  dispose(): void;
}

export class Stations {
  private readonly cache = new Map<string, THREE.Material>();
  private readonly track: Track;
  private readonly assets: Assets;

  constructor(track: Track, assets: Assets) {
    this.track = track;
    this.assets = assets;
  }

  private shared(key: string, make: () => THREE.Material): THREE.Material {
    let material = this.cache.get(key);
    if (!material) this.cache.set(key, (material = make()));
    return material;
  }

  private material(source: THREE.MeshStandardMaterial, station: TrackStation): THREE.Material {
    if (source.name === 'accent') {
      return this.shared('accent', () => Object.assign(source.clone(), { color: new THREE.Color(this.track.line.color) }));
    }
    if (source.name === 'sign') return this.signMaterial(station, true);
    if (source.name === 'advert') {
      const i = station.index % 8;
      return this.shared(`advert:${i}`, () => {
        const map = advert(i, 512, 256, true);
        return new THREE.MeshStandardMaterial({ name: 'advert', map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.15 });
      });
    }
    return source;
  }

  private signMaterial(station: TrackStation, gltf: boolean): THREE.Material {
    return this.shared(`sign:${station.name}:${gltf}`, () => {
      const map = stationSign(station.name, station.kn, this.track.line.color, station.uc, gltf);
      return new THREE.MeshStandardMaterial({ name: 'sign', map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.55 });
    });
  }

  private modules(group: THREE.Group, station: TrackStation): void {
    const under = this.track.structure(station.s) === 'tunnel';
    const model = under ? this.assets.stationUg : this.assets.station;
    const island = station.side === 'R';
    const prefix = under ? 'station_ug' : 'station';
    const names = [prefix, 'sign_a', 'sign_b'];
    if (!island) names.push(`${prefix}_back`);
    else if (under) names.push('station_ug_wall');
    const parts = model.children.filter((child) => names.includes(child.name));
    const placements: THREE.Matrix4[] = [];
    for (let k = 0; k < MODULES; k++) {
      const s = station.s - 60 + k * 15;
      const heading = headingAt(this.track, s);
      const player = this.track.position(s);
      const other = this.track.opposite(s);
      // The module's platform is on its +X (left); turning it half round puts it on the right.
      placements.push(placement(player.x, player.y, player.z, heading + (island ? Math.PI : 0)));
      placements.push(placement(other.x, other.y, other.z, heading + (island ? 0 : Math.PI)));
    }

    const buckets = new Map<string, { material: THREE.Material; geometries: THREE.BufferGeometry[] }>();
    model.updateMatrixWorld(true);
    for (const matrix of placements) {
      for (const child of parts) {
        child.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const material = this.material(mesh.material as THREE.MeshStandardMaterial, station);
          const key = `${material.uuid}:${Object.keys(mesh.geometry.attributes).sort().join()}`;
          let bucket = buckets.get(key);
          if (!bucket) buckets.set(key, (bucket = { material, geometries: [] }));
          bucket.geometries.push(mesh.geometry.clone().applyMatrix4(matrix.clone().multiply(mesh.matrixWorld)));
        });
      }
    }
    for (const { material, geometries } of buckets.values()) {
      const merged = mergeGeometries(geometries);
      geometries.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = !under;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    if (under) this.endWalls(group, station);
    else this.concourse(group, station);
  }

  /** Headwalls with tunnel mouths, plus the box walls and roof beyond the platform ends. */
  private endWalls(group: THREE.Group, station: TrackStation): void {
    const concrete = this.shared('endwall', () => Object.assign(this.assets.materials.concrete.clone(), { side: THREE.DoubleSide }));
    for (const sign of [-1, 1]) {
      const s = station.s + sign * STATION_BOX;
      const p = this.track.position(s);
      const o = this.track.opposite(s);
      const gap = Math.hypot(o.x - p.x, o.z - p.z);
      const half = gap / 2 + 6.2;
      const shape = new THREE.Shape();
      shape.moveTo(-half, -0.4);
      shape.lineTo(half, -0.4);
      shape.lineTo(half, 5.3);
      shape.lineTo(-half, 5.3);
      for (const x of [-gap / 2, gap / 2]) {
        const hole = new THREE.Path();
        hole.absarc(x, 1.9, 2.85, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
      const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape, 32), concrete);
      wall.position.set((p.x + o.x) / 2, p.y, (p.z + o.z) / 2);
      wall.rotation.y = headingAt(this.track, s);
      group.add(wall, mouth(wall, -gap / 2, sign * 0.4));

      const length = STATION_BOX - 67;
      const mid = station.s + sign * (67 + length / 2);
      const mp = this.track.position(mid);
      const mo = this.track.opposite(mid);
      const span = new THREE.Group();
      span.position.set((mp.x + mo.x) / 2, mp.y, (mp.z + mo.z) / 2);
      span.rotation.y = headingAt(this.track, mid);
      const width = Math.hypot(mo.x - mp.x, mo.z - mp.z) / 2 + 6.2;
      for (const [w, h, x, y] of [[width * 2, 0.3, 0, 5.15], [0.3, 5.6, -width, 2.3], [0.3, 5.6, width, 2.3]]) {
        const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, length + 0.5), this.assets.materials.concrete);
        piece.position.set(x, y, 0);
        span.add(piece);
      }
      group.add(span);
    }
  }

  /** The ticketing level under an elevated station, with entrances down to the street. */
  private concourse(group: THREE.Group, station: TrackStation): void {
    const m = this.assets.materials;
    const s = station.s;
    const heading = headingAt(this.track, s);
    const p = this.track.position(s);
    const o = this.track.opposite(s);
    const gap = Math.hypot(o.x - p.x, o.z - p.z);
    const ground = this.track.groundAt(s);
    const half = station.side === 'L' ? gap / 2 + 5.7 : gap / 2 + 2.2;
    const cx = (p.x + o.x) / 2;
    const cz = (p.z + o.z) / 2;
    const right = { x: -Math.cos(heading), z: Math.sin(heading) };
    const forward = { x: Math.sin(heading), z: Math.cos(heading) };
    const box = (w: number, h: number, d: number, lateral: number, along: number, y: number, material: THREE.Material) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(cx + right.x * lateral + forward.x * along, y, cz + right.z * lateral + forward.z * along);
      mesh.rotation.y = heading;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    const glass = this.shared('concourseGlass', () => new THREE.MeshStandardMaterial({ color: 0x35536b, metalness: 0.7, roughness: 0.15, emissive: 0xffd9a0, emissiveIntensity: 0 }));
    const band = this.shared('accent', () => new THREE.MeshStandardMaterial({ color: this.track.line.color }));
    const level = p.y - 6.2;
    if (level - ground > 3.5) {
      box(half * 2, 3.4, 84, 0, 0, level, m.concourse);
      box(half * 2 + 0.1, 1.5, 78, 0, 0, level + 0.1, glass);
      box(half * 2 + 0.16, 0.35, 84.1, 0, 0, level + 1.45, band);
      for (const along of [-30, 0, 30]) {
        for (const lateral of [-half + 1, half - 1]) box(1.1, level - 1.7 - ground, 1.1, lateral, along, (level - 1.7 + ground) / 2, m.pierConcrete);
      }
    }
    for (const lateral of [-half - 4.2, half + 4.2]) {
      for (const along of [-32, 28]) {
        const h = Math.max(4, level + 1.8 - ground);
        box(4.2, h, 5.5, lateral, along, ground + h / 2, m.concourse);
        box(4.3, 0.25, 6.2, lateral, along, ground + h + 0.1, band);
        box(4.25, h * 0.55, 3, lateral, along, ground + h * 0.55, glass);
        box(2.6, 2.6, 3, lateral - Math.sign(lateral) * 3, along, level, m.concourse);
      }
    }
    const signMaterial = this.signMaterial(station, false);
    for (const side of [-1, 1]) {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.85), signMaterial);
      sign.position.set(cx + right.x * side * (half + 0.12), level - 0.2, cz + right.z * side * (half + 0.12));
      sign.rotation.y = heading - side * (Math.PI / 2);
      group.add(sign);
    }
  }

  private populate(crowd: Crowd, station: TrackStation): void {
    const rnd = seeded(station.index * 977 + 13);
    const playerSide = station.side === 'L' ? -1 : 1;
    const hub = /Vidyalaya|Silk|Jayadeva|Majestic|Gandhi|Krishnaraja|Electronic/.test(station.name);
    const count = station.uc ? 0 : hub ? 55 : 30;
    for (let i = 0; i < count; i++) {
      const s = station.s + (rnd() - 0.5) * 118;
      const lateral = playerSide * (2.2 + rnd() * 2.4);
      crowd.add(
        { s, lateral, model: rnd() < 0.55 ? 0 : 1, state: 'waiting', targetS: s, targetLateral: lateral, delay: 0, speed: 1.1 + rnd() * 0.6 },
        SHIRTS[Math.floor(rnd() * SHIRTS.length)],
      );
    }
    // A few people waiting on the other platform.
    const o = this.track.opposite(station.s);
    const p = this.track.position(station.s);
    const gap = Math.hypot(o.x - p.x, o.z - p.z);
    for (let i = 0; i < (station.uc ? 0 : 14); i++) {
      const s = station.s + (rnd() - 0.5) * 110;
      const off = 2.3 + rnd() * 2.2;
      const lateral = station.side === 'L' ? gap + off : gap - off;
      crowd.add(
        { s, lateral, model: i % 2, state: 'waiting', targetS: s, targetLateral: lateral, delay: 0, speed: 0 },
        SHIRTS[Math.floor(rnd() * SHIRTS.length)],
      );
    }
  }

  build(station: TrackStation): StationView {
    const group = new THREE.Group();
    this.modules(group, station);
    const crowd = new Crowd(this.track, [this.assets.props.person_a, this.assets.props.person_b], 140);
    this.populate(crowd, station);
    group.add(crowd.group);

    const lamp = new THREE.MeshBasicMaterial({ color: 0xff2a1f });
    const stop = this.track.stopPoint(station.index) + 11;
    const side = station.side === 'L' ? 2.15 : -2.15;
    const base = this.track.position(stop, side, 1.6);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), this.assets.materials.darkMetal);
    post.position.set(base.x, base.y, base.z);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.18), this.assets.materials.darkMetal);
    head.position.set(base.x, base.y + 1.75, base.z);
    head.rotation.y = headingAt(this.track, stop);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), lamp);
    const t = this.track.tangent(stop);
    bulb.position.set(base.x - t.x * 0.1, base.y + 1.75, base.z - t.z * 0.1);
    group.add(post, head, bulb);

    return {
      station,
      group,
      crowd,
      setSignal: (green) => lamp.color.set(green ? 0x2bff6a : 0xff2a1f),
      dispose: () => {
        group.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh && !(mesh as THREE.InstancedMesh).isInstancedMesh) mesh.geometry.dispose();
        });
        lamp.dispose();
      },
    };
  }
}
