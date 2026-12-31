/** Left-hand road traffic on the mapped streets near the train. */
import * as THREE from 'three';
import type { Assets } from './assets';
import type { Road } from './city';
import { seeded } from './textures';

interface Vehicle {
  road: Road;
  cum: Float32Array;
  dist: number;
  speed: number;
  dir: 1 | -1;
  lane: number;
  type: number;
  seg: number;
}

const TYPES = ['auto', 'car_sedan', 'car_hatch', 'scooter', 'bus', 'truck'] as const;
const WEIGHTS = [0.27, 0.24, 0.17, 0.22, 0.06, 0.04];
const PAINT = [0xf5f5f5, 0xc0392b, 0x2471a3, 0x1c2833, 0xb2babb, 0x117a65, 0x7b241c, 0xd4ac0d];
const BUS = [0x1f6fb2, 0x2e8b57, 0xb03a2e];

export class Traffic {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[][];
  private vehicles: Vehicle[] = [];
  private readonly capacity: number;
  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor(assets: Assets, capacity: number) {
    this.capacity = capacity;
    this.meshes = TYPES.map((type) =>
      assets.props[type].map((part) => {
        const mesh = new THREE.InstancedMesh(part.geometry, part.tint ? part.material.clone() : part.material, capacity);
        mesh.count = 0;
        mesh.frustumCulled = false;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        this.group.add(mesh);
        return mesh;
      }),
    );
  }

  /** Repopulate vehicles for the streets currently in view. */
  setRoads(roads: Road[], seed: number): void {
    const rnd = seeded(seed + 17);
    const busy = roads.filter((r) => r.c <= 4 && r.length > 30).sort((a, b) => a.c - b.c);
    const kept = new Map<Road, Vehicle[]>();
    for (const v of this.vehicles) {
      let list = kept.get(v.road);
      if (!list) kept.set(v.road, (list = []));
      list.push(v);
    }
    const next: Vehicle[] = [];
    for (const road of busy) {
      if (next.length >= this.capacity) break;
      const existing = kept.get(road);
      if (existing) {
        next.push(...existing.slice(0, this.capacity - next.length));
        continue;
      }
      const spacing = road.c <= 2 ? 22 : road.c === 3 ? 40 : 70;
      const count = Math.floor(road.length / spacing + rnd());
      const cum = cumulative(road);
      for (let i = 0; i < count && next.length < this.capacity; i++) {
        const pick = rnd();
        let type = 0;
        for (let acc = WEIGHTS[0]; acc < pick && type < TYPES.length - 1; acc += WEIGHTS[++type]);
        const dir: 1 | -1 = road.oneway || rnd() < 0.5 ? 1 : -1;
        const lane = road.oneway ? (rnd() < 0.5 ? -1 : 1) * road.width * 0.22 : road.width * 0.24;
        next.push({ road, cum, dist: rnd() * road.length, speed: (type === 4 ? 5 : 6) + rnd() * 6, dir, lane, type, seg: 0 });
      }
    }
    this.vehicles = next;
    const counts = TYPES.map(() => 0);
    const color = new THREE.Color();
    for (const v of this.vehicles) {
      const index = counts[v.type]++;
      const paint = v.type === 4 ? BUS[index % BUS.length] : PAINT[Math.floor(rnd() * PAINT.length)];
      for (const mesh of this.meshes[v.type]) if ((mesh.material as THREE.Material).name === 'tint') mesh.setColorAt(index, color.set(paint));
    }
    this.meshes.forEach((set, type) => {
      for (const mesh of set) {
        mesh.count = counts[type];
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    });
  }

  update(dt: number): void {
    const counts = TYPES.map(() => 0);
    for (const v of this.vehicles) {
      v.dist += v.speed * v.dir * dt;
      if (v.dist > v.road.length) v.dist -= v.road.length;
      if (v.dist < 0) v.dist += v.road.length;
      const p = v.road.points;
      const cum = v.cum;
      let i = Math.min(v.seg, cum.length - 2);
      while (i > 0 && cum[i] > v.dist) i--;
      while (i < cum.length - 2 && cum[i + 1] < v.dist) i++;
      v.seg = i;
      const t = (v.dist - cum[i]) / (cum[i + 1] - cum[i] || 1);
      const dx = (p[i * 3 + 3] - p[i * 3]) * v.dir;
      const dz = (p[i * 3 + 5] - p[i * 3 + 2]) * v.dir;
      const len = Math.hypot(dx, dz) || 1;
      // Keep left: the left of heading (dx, dz) is (dz, -dx).
      const x = p[i * 3] + (p[i * 3 + 3] - p[i * 3]) * t + (dz / len) * v.lane;
      const z = p[i * 3 + 2] + (p[i * 3 + 5] - p[i * 3 + 2]) * t - (dx / len) * v.lane;
      const y = p[i * 3 + 1] + (p[i * 3 + 4] - p[i * 3 + 1]) * t;
      this.quaternion.setFromAxisAngle(this.up, Math.atan2(dx, dz));
      this.matrix.compose(new THREE.Vector3(x, y, z), this.quaternion, new THREE.Vector3(1, 1, 1));
      const index = counts[v.type]++;
      for (const mesh of this.meshes[v.type]) mesh.setMatrixAt(index, this.matrix);
    }
    for (const set of this.meshes) for (const mesh of set) mesh.instanceMatrix.needsUpdate = true;
  }
}

function cumulative(road: Road): Float32Array {
  const p = road.points;
  const out = new Float32Array(p.length / 3);
  for (let i = 1; i < out.length; i++) out[i] = out[i - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 2] - p[i * 3 - 1]);
  return out;
}
