/** Pedestrians walking along the footpaths of the streets near the line. */
import * as THREE from 'three';
import type { Assets } from './assets';
import type { Road } from './city';
import { viewState } from './shared';
import { seeded } from './textures';

interface Walker {
  road: Road;
  cum: Float32Array;
  dist: number;
  dir: 1 | -1;
  offset: number;
  speed: number;
  model: number;
  seg: number;
  phase: number;
  colour: THREE.Color;
}

const CLOTHES = [0xc0392b, 0x2e86c1, 0xf1c40f, 0x27ae60, 0x8e44ad, 0xecf0f1, 0x34495e, 0xe67e22, 0x16a085, 0xd35480, 0xaed6f1, 0xf5cba7, 0x7b241c];

export class Walkers {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[];
  private walkers: Walker[] = [];
  private readonly capacity: number;
  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly position = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly counts = [0, 0];
  private readonly sphere = new THREE.Sphere(new THREE.Vector3(), 5);
  private time = 0;

  constructor(assets: Assets, capacity: number) {
    this.capacity = capacity;
    this.meshes = [assets.props.person_a, assets.props.person_b].map(([part]) => {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, capacity);
      // Creates the colour attribute before the shader is first compiled.
      mesh.setColorAt(0, new THREE.Color(1, 1, 1));
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      return mesh;
    });
  }

  setRoads(roads: Road[], x: number, z: number, seed: number): void {
    const rnd = seeded(seed + 91);
    const rank = (r: Road) => {
      const m = Math.floor(r.points.length / 6) * 3;
      return (r.distance ?? 100) + Math.hypot(r.points[m] - x, r.points[m + 2] - z) * 0.6;
    };
    const paths = roads.filter((r) => !r.level && r.length > 20).sort((a, b) => rank(a) - rank(b));
    const next: Walker[] = [];
    for (const road of paths) {
      if (next.length >= this.capacity) break;
      const count = Math.floor(road.length / (road.c <= 3 ? 16 : 24) + rnd());
      const cum = cumulative(road);
      for (let i = 0; i < count && next.length < this.capacity; i++) {
        const side = rnd() < 0.5 ? -1 : 1;
        // On the footpath of wide streets, along the edge of narrow ones.
        const offset = side * (road.width / 2 + (road.c <= 3 ? 0.5 + rnd() * 1.4 : -0.45));
        const colour = new THREE.Color(CLOTHES[Math.floor(rnd() * CLOTHES.length)]);
        next.push({ road, cum, dist: rnd() * road.length, dir: rnd() < 0.5 ? 1 : -1, offset, speed: 0.8 + rnd() * 0.7, model: rnd() < 0.55 ? 0 : 1, seg: 0, phase: rnd() * 6, colour });
      }
    }
    this.walkers = next;
  }

  update(dt: number): void {
    this.time += dt;
    this.counts[0] = this.counts[1] = 0;
    for (const w of this.walkers) {
      const length = w.road.length;
      w.dist += w.speed * w.dir * dt;
      if (w.dist > length) w.dir = -1;
      if (w.dist < 0) w.dir = 1;
      const p = w.road.points;
      const cum = w.cum;
      let i = Math.min(w.seg, cum.length - 2);
      while (i > 0 && cum[i] > w.dist) i--;
      while (i < cum.length - 2 && cum[i + 1] < w.dist) i++;
      w.seg = i;
      const t = (w.dist - cum[i]) / (cum[i + 1] - cum[i] || 1);
      const dx = p[i * 3 + 3] - p[i * 3];
      const dz = p[i * 3 + 5] - p[i * 3 + 2];
      const len = Math.hypot(dx, dz) || 1;
      const x = p[i * 3] + dx * t - (dz / len) * w.offset;
      const z = p[i * 3 + 2] + dz * t + (dx / len) * w.offset;
      // Footpaths are raised; a small bob reads as walking.
      const stride = this.time * w.speed * 4.5 + w.phase;
      const y = p[i * 3 + 1] + (p[i * 3 + 4] - p[i * 3 + 1]) * t + (w.road.c <= 3 ? 0.16 : 0.02) + Math.abs(Math.sin(stride)) * 0.035;
      this.sphere.center.set(x, y, z);
      if (!viewState.frustum.intersectsSphere(this.sphere)) continue;
      this.quaternion.setFromAxisAngle(this.up, Math.atan2(dx * w.dir, dz * w.dir) + Math.sin(stride) * 0.06);
      this.matrix.compose(this.position.set(x, y, z), this.quaternion, this.one);
      const index = this.counts[w.model]++;
      this.meshes[w.model].setMatrixAt(index, this.matrix);
      this.meshes[w.model].setColorAt(index, w.colour);
    }
    this.meshes.forEach((mesh, i) => {
      mesh.count = this.counts[i];
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    });
  }

  dispose(): void {
    for (const mesh of this.meshes) mesh.dispose();
  }
}

function cumulative(road: Road): Float32Array {
  const p = road.points;
  const out = new Float32Array(p.length / 3);
  for (let i = 1; i < out.length; i++) out[i] = out[i - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 2] - p[i * 3 - 1]);
  return out;
}
