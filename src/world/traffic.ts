/** Left-hand road traffic with the city's mix of vehicles, queueing behind slower ones. */
import * as THREE from 'three';
import type { Assets } from './assets';
import type { Road } from './city';
import { viewState, worldUniforms } from './shared';
import type { CityStyle } from './styles';
import { seeded } from './textures';

interface Vehicle {
  road: Road;
  cum: Float32Array;
  dist: number;
  cruise: number;
  speed: number;
  dir: 1 | -1;
  lane: number;
  type: number;
  seg: number;
  colour: THREE.Color;
  leader?: Vehicle;
}

/** Length and cruising speed (m/s) of each model. */
const SIZE: Record<string, [number, number]> = {
  auto: [2.6, 8], car_hatch: [3.7, 11], car_sedan: [4.5, 11], car_suv: [4.6, 11], scooter: [1.8, 9], bike: [2.0, 11],
  bus: [10.6, 7], truck: [6.6, 7], tempo: [3.6, 8], erickshaw: [2.5, 4.5], taxi_mumbai: [4.0, 10], taxi_kolkata: [4.3, 9],
};
export const PAINT = [0xf5f5f5, 0xf5f5f5, 0xe8e8e8, 0xc0392b, 0x2471a3, 0x1c2833, 0xb2babb, 0x117a65, 0x7b241c, 0xd4ac0d, 0x5d6d7e];
export const GOODS = [0xf39c12, 0x2471a3, 0x1e8449, 0xc0392b, 0xf5f5f5];
export const E_RICKSHAW = [0x1e8449, 0x2471a3, 0xd4ac0d];

export class Traffic {
  readonly group = new THREE.Group();
  private readonly types: string[];
  private readonly weights: number[];
  private readonly meshes: THREE.InstancedMesh[][];
  private readonly beams: THREE.InstancedMesh;
  private readonly beamMaterial: THREE.MeshBasicMaterial;
  private vehicles: Vehicle[] = [];
  private readonly capacity: number;
  private readonly buses: number[];
  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly position = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly beamScale = new THREE.Vector3(1, 1, 1);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly sphere = new THREE.Sphere(new THREE.Vector3(), 12);
  private readonly counts: number[];

  constructor(assets: Assets, style: CityStyle, capacity: number) {
    this.capacity = capacity;
    this.buses = style.buses;
    this.types = style.vehicles.map(([t]) => t);
    const total = style.vehicles.reduce((a, [, w]) => a + w, 0);
    let acc = 0;
    this.weights = style.vehicles.map(([, w]) => (acc += w / total));
    this.counts = this.types.map(() => 0);
    this.meshes = this.types.map((type) =>
      assets.props[type].map((part) => {
        const mesh = new THREE.InstancedMesh(part.geometry, part.material, capacity);
        mesh.userData.tint = part.tint;
        // Creates the colour attribute before the shader is first compiled.
        if (part.tint) mesh.setColorAt(0, new THREE.Color(1, 1, 1));
        mesh.count = 0;
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        this.group.add(mesh);
        return mesh;
      }),
    );
    this.beamMaterial = assets.materials.lightPool.clone();
    this.beamMaterial.color.set(0xfff0c8);
    const beam = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.beams = new THREE.InstancedMesh(beam, this.beamMaterial, capacity);
    this.beams.frustumCulled = false;
    this.beams.count = 0;
    this.beams.renderOrder = 2;
    this.group.add(this.beams);
  }

  /** Repopulate vehicles for the streets in view, those nearest the line first. */
  setRoads(roads: Road[], x: number, z: number, seed: number): void {
    const rnd = seeded(seed + 17);
    const rank = (r: Road) => {
      const m = Math.floor(r.points.length / 6) * 3;
      return (r.distance ?? 100) * 2 + Math.hypot(r.points[m] - x, r.points[m + 2] - z) + r.c * 25;
    };
    const busy = roads.filter((r) => r.c <= 4 && r.length > 25).sort((a, b) => rank(a) - rank(b));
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
      const spacing = road.c <= 2 ? 17 : road.c === 3 ? 30 : 55;
      const count = Math.floor(road.length / spacing + rnd());
      const cum = cumulative(road);
      const lanesEach = road.width >= (road.oneway ? 6.5 : 12) ? 2 : 1;
      for (let i = 0; i < count && next.length < this.capacity; i++) {
        const pick = rnd();
        const type = Math.max(0, this.weights.findIndex((w) => pick <= w));
        const dir: 1 | -1 = road.oneway || rnd() < 0.5 ? 1 : -1;
        const lane = Math.floor(rnd() * lanesEach);
        // Offset to the left of the direction of travel (right is negative).
        const offset = road.oneway
          ? lanesEach === 2 ? (lane ? -1 : 1) * road.width * 0.23 : 0
          : lanesEach === 2 ? road.width * (lane ? 0.36 : 0.15) : road.width * 0.25;
        const name = this.types[type];
        const [, speed] = SIZE[name];
        const cruise = speed * (0.8 + rnd() * 0.4) * (road.c <= 2 ? 1.15 : 1);
        const palette = name === 'bus' ? this.buses : name === 'truck' || name === 'tempo' ? GOODS : name === 'erickshaw' ? E_RICKSHAW : PAINT;
        const colour = new THREE.Color(palette[Math.floor(rnd() * palette.length)]);
        next.push({ road, cum, dist: rnd() * road.length, cruise, speed: cruise, dir, lane: offset, type, seg: 0, colour });
      }
    }
    this.vehicles = next;
    this.queue();
  }

  /** Link each vehicle to the one ahead of it in the same lane. */
  private queue(): void {
    const lanes = new Map<Road, Map<string, Vehicle[]>>();
    for (const v of this.vehicles) {
      let road = lanes.get(v.road);
      if (!road) lanes.set(v.road, (road = new Map()));
      const key = `${v.dir}:${v.lane}`;
      let list = road.get(key);
      if (!list) road.set(key, (list = []));
      list.push(v);
    }
    for (const road of lanes.values()) {
      for (const list of road.values()) {
        list.sort((a, b) => (a.dist - b.dist) * a.dir);
        list.forEach((v, i) => (v.leader = list.length > 1 ? list[(i + 1) % list.length] : undefined));
      }
    }
  }

  update(dt: number): void {
    const night = worldUniforms.night.value;
    this.beamMaterial.opacity = night * 0.3;
    this.beamMaterial.visible = night > 0.25;
    this.counts.fill(0);
    let beam = 0;
    for (const v of this.vehicles) {
      const length = v.road.length;
      const [size] = SIZE[this.types[v.type]];
      let target = v.cruise;
      if (v.leader) {
        const gap = (((v.leader.dist - v.dist) * v.dir) % length + length) % length;
        const room = gap - size - 2;
        if (room < 10) target = Math.min(target, v.leader.speed * Math.max(0, room / 10) + Math.max(0, room - 4) * 0.3);
      }
      v.speed += (target - v.speed) * Math.min(1, dt * 2);
      v.dist += v.speed * v.dir * dt;
      if (v.dist > length) v.dist -= length;
      if (v.dist < 0) v.dist += length;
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
      this.sphere.center.set(x, y + 1.5, z);
      if (!viewState.frustum.intersectsSphere(this.sphere)) continue;
      this.quaternion.setFromAxisAngle(this.up, Math.atan2(dx, dz));
      this.matrix.compose(this.position.set(x, y, z), this.quaternion, this.one);
      const index = this.counts[v.type]++;
      for (const mesh of this.meshes[v.type]) {
        mesh.setMatrixAt(index, this.matrix);
        if (mesh.userData.tint) mesh.setColorAt(index, v.colour);
      }
      if (this.beamMaterial.visible) {
        const reach = size / 2 + 3.2;
        this.position.set(x + (dx / len) * reach, y + 0.05, z + (dz / len) * reach);
        this.matrix.compose(this.position, this.quaternion, this.beamScale.set(3.2, 1, 6.5));
        this.beams.setMatrixAt(beam++, this.matrix);
      }
    }
    this.meshes.forEach((set, type) => {
      for (const mesh of set) {
        mesh.count = this.counts[type];
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    });
    this.beams.count = beam;
    if (beam) this.beams.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.beams.geometry.dispose();
    this.beamMaterial.dispose();
    for (const set of this.meshes) for (const mesh of set) mesh.dispose();
  }
}

function cumulative(road: Road): Float32Array {
  const p = road.points;
  const out = new Float32Array(p.length / 3);
  for (let i = 1; i < out.length; i++) out[i] = out[i - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 2] - p[i * 3 - 1]);
  return out;
}
