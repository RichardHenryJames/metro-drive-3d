/**
 * Streams track, city and station geometry around the train. Building work is time-sliced
 * over frames so streaming never causes a hitch.
 */
import * as THREE from 'three';
import type { Track, TrackStation } from '../line/Track';
import type { Assets } from './assets';
import { CHUNK, City, type Road } from './city';
import { landmarkGeometry, landmarkMaterial, loadLandmarks, type LandmarkModel } from './landmarks';
import { Scheduler, type Job } from './scheduler';
import { worldUniforms } from './shared';
import { Skyline } from './skyline';
import { Stations, type StationView } from './stations';
import { Structures } from './structures';
import { Traffic } from './traffic';
import { Walkers } from './walkers';

export interface Quality {
  name: 'low' | 'medium' | 'high';
  pixelRatio: number;
  shadows: number;
  view: number;
  density: number;
  vehicles: number;
  bloom: boolean;
  /** Distance from the line for fully detailed, simplified and leafy scenery. */
  near: number;
  mid: number;
  trees: number;
  walkers: number;
}

export const QUALITY: Record<Quality['name'], Quality> = {
  low: { name: 'low', pixelRatio: 1, shadows: 0, view: 550, density: 0.6, vehicles: 45, bloom: false, near: 45, mid: 110, trees: 45, walkers: 25 },
  medium: { name: 'medium', pixelRatio: 1.5, shadows: 1024, view: 850, density: 0.82, vehicles: 100, bloom: false, near: 70, mid: 170, trees: 75, walkers: 70 },
  high: { name: 'high', pixelRatio: 2, shadows: 2048, view: 1150, density: 1, vehicles: 200, bloom: true, near: 110, mid: 260, trees: 130, walkers: 150 },
};

/** Milliseconds of building work per frame while driving, and while loading. */
const BUDGET = 4;
const LOADING_BUDGET = 28;
/** Landmarks within this distance of the train can be seen. */
const LANDMARK_REACH = 1600;

export class World {
  readonly group = new THREE.Group();
  readonly city: City;
  private readonly structures: Structures;
  private readonly stations: Stations;
  private readonly traffic: Traffic;
  private readonly walkers: Walkers;
  private readonly skyline: Skyline;
  private readonly scheduler = new Scheduler();
  private readonly chunks = new Map<number, THREE.Group>();
  private readonly stationViews = new Map<number, StationView>();
  private readonly list: number[] = [];
  private readonly chunkKeys: string[];
  private readonly stationKeys: string[];
  private trafficKey = -1;
  private readonly here = new THREE.Vector3();
  private readonly landmarks = new THREE.Group();
  /** Landmark models are on their way; chunks wait so nothing is built over them. */
  private waiting = false;
  private disposed = false;
  /** Everything wanted at the start has been built. */
  private ready = false;
  private calls = 0;
  private queued = 0;
  private s = 0;

  private readonly track: Track;
  private readonly quality: Quality;
  private readonly assets: Assets;

  constructor(track: Track, assets: Assets, quality: Quality) {
    this.track = track;
    this.quality = quality;
    this.assets = assets;
    this.chunkKeys = Array.from({ length: Math.floor(track.length / CHUNK) + 1 }, (_, i) => `c${i}`);
    this.stationKeys = track.stations.map((st) => `s${st.index}`);
    this.city = new City(track, track.line, assets, {
      radius: Math.min(420, quality.view * 0.55),
      near: quality.near,
      mid: quality.mid,
      trees: quality.trees,
      density: quality.density,
    });
    this.structures = new Structures(track, assets);
    this.stations = new Stations(track, assets, this.city.style, (s, reach) => this.city.flyoverNear(s, reach));
    this.traffic = new Traffic(assets, this.city.style, quality.vehicles);
    this.walkers = new Walkers(assets, quality.walkers);
    this.skyline = new Skyline(track, quality.view, this.city.style);
    this.group.add(this.traffic.group, this.walkers.group, this.skyline.group, this.landmarks, this.city.areas);
    this.placeLandmarks();
  }

  private placeLandmarks(): void {
    const list = this.track.line.landmarks ?? [];
    if (!list.length) return;
    this.waiting = true;
    loadLandmarks()
      .then((models) => {
        if (this.disposed) return;
        const placed = list.flatMap((l) => {
          const model = models.get(l.id);
          return model ? [{ ...l, model, y: this.city.exclude(l.x, l.z, l.heading, model.box) }] : [];
        });
        this.queue('landmarks', -1, this.buildLandmarks(placed));
      })
      .catch((error) => console.warn('Landmarks unavailable', error))
      .finally(() => (this.waiting = false));
  }

  private *buildLandmarks(list: { id: string; x: number; y: number; z: number; heading: number; model: LandmarkModel }[]): Job {
    for (const l of list) {
      const mesh = new THREE.Mesh(landmarkGeometry(l.id, l.model), landmarkMaterial());
      mesh.position.set(l.x, l.y, l.z);
      mesh.userData.home = mesh.position.clone();
      mesh.rotation.y = l.heading;
      mesh.updateMatrix();
      mesh.matrixAutoUpdate = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.landmarks.add(mesh);
      yield;
    }
  }

  /** Chunk indices needed around the train front, nearest first. */
  private wanted(s: number, behindCamera: number): number[] {
    const first = Math.max(0, Math.floor((s - 140 - behindCamera) / CHUNK));
    const last = Math.min(this.chunkKeys.length - 1, Math.floor((s + this.quality.view * 0.85) / CHUNK));
    const list = this.list;
    list.length = 0;
    for (let i = first; i <= last; i++) list.push(i);
    return list;
  }

  private queue(key: string, priority: number, job: Job): void {
    this.scheduler.add(key, priority, job);
    this.queued++;
  }

  private *buildChunk(i: number, group: THREE.Group): Job {
    yield* this.structures.build(group, i * CHUNK, (i + 1) * CHUNK);
    yield* this.city.build(i, group);
  }

  private *buildStation(station: TrackStation): Job {
    const view = yield* this.stations.build(station);
    this.stationViews.set(station.index, view);
    this.group.add(view.group);
  }

  /** Spends this frame's budget on missing geometry; returns how much loading remains. */
  stream(s: number, budget: number, behind = 0): number {
    this.s = s;
    const wanted = this.wanted(s, behind);
    if (this.waiting) return wanted.length + 1;
    for (const [i, group] of this.chunks) {
      if (wanted.includes(i)) continue;
      this.scheduler.cancel(this.chunkKeys[i]);
      this.group.remove(group);
      dispose(group);
      this.chunks.delete(i);
    }
    const here = s / CHUNK;
    for (const i of wanted) {
      const key = this.chunkKeys[i];
      // Ahead of the train first; chunks left behind matter least.
      const priority = Math.abs(i + 0.5 - here) + (i + 1 < here ? 1.5 : 0);
      if (this.chunks.has(i)) this.scheduler.prioritise(key, priority);
      else {
        const group = new THREE.Group();
        this.chunks.set(i, group);
        this.group.add(group);
        this.queue(key, priority, this.buildChunk(i, group));
      }
    }

    for (const st of this.track.stations) {
      const distance = st.s - s;
      const near = distance > -400 - behind && distance < this.quality.view * 0.85;
      const key = this.stationKeys[st.index];
      const view = this.stationViews.get(st.index);
      if (near && !view && !this.scheduler.has(key)) this.queue(key, Math.max(0, Math.abs(distance) / CHUNK - 0.6), this.buildStation(st));
      else if (!near) {
        this.scheduler.cancel(key);
        if (view) {
          this.group.remove(view.group);
          view.dispose();
          this.stationViews.delete(st.index);
        }
      }
    }

    this.scheduler.run(this.ready ? BUDGET * Math.max(1, budget) : LOADING_BUDGET);
    const left = this.scheduler.size;
    if (!left) this.ready = true;

    const front = this.track.position(s, 0, 0, this.here);
    this.city.showAreas(front.x, front.z, this.quality.view);

    const key = (wanted[0] ?? 0) * 100_000 + wanted.length;
    if (key !== this.trafficKey && !wanted.some((i) => this.scheduler.has(this.chunkKeys[i]))) {
      this.trafficKey = key;
      const roads: Road[] = [];
      for (const i of wanted) roads.push(...(this.city.chunkRoads.get(i) ?? []));
      this.traffic.setRoads(roads, front.x, front.z, wanted[0] ?? 0);
      this.walkers.setRoads(roads, front.x, front.z, wanted[0] ?? 0);
    }
    // The loading screen reads this as "frames still to go".
    this.calls++;
    return left ? Math.ceil((left * this.calls) / Math.max(1, this.queued - left)) : 0;
  }

  station(index: number): StationView | undefined {
    return this.stationViews.get(index);
  }

  update(dt: number, signalGreen: (index: number) => boolean): void {
    this.traffic.update(dt);
    this.walkers.update(dt);
    for (const [index, view] of this.stationViews) {
      view.setSignal(signalGreen(index));
      view.update(dt, this.s);
      view.crowd.update(dt);
    }
    const night = worldUniforms.night.value;
    const pool = this.assets.materials.lightPool;
    pool.opacity = night * 0.65;
    pool.visible = night > 0.2;
    this.skyline.update(this.s);
    const here = this.track.position(this.s, 0, 0, this.here);
    for (const mesh of this.landmarks.children as THREE.Mesh[]) {
      const home = mesh.userData.home as THREE.Vector3;
      const distance = Math.hypot(home.x - here.x, home.z - here.z);
      mesh.visible = distance < LANDMARK_REACH;
      // Far ones are drawn nearer and smaller (the same size on screen), in front of the skyline backdrop.
      const k = Math.min(1, this.quality.view / Math.max(1, distance));
      if (Math.abs(k - mesh.scale.x) < 0.001 && k === 1) continue;
      mesh.position.copy(home).sub(here).multiplyScalar(k).add(here);
      mesh.scale.setScalar(k);
      mesh.updateMatrix();
    }
  }

  dispose(): void {
    this.disposed = true;
    this.scheduler.clear();
    for (const group of this.chunks.values()) dispose(group);
    for (const view of this.stationViews.values()) view.dispose();
    this.chunks.clear();
    this.stationViews.clear();
    this.city.dispose();
    this.stations.dispose();
    this.structures.dispose();
    this.skyline.dispose();
    this.traffic.dispose();
    this.walkers.dispose();
    this.group.removeFromParent();
  }
}

function dispose(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.InstancedMesh;
    if (mesh.isInstancedMesh) mesh.dispose();
    else {
      const geometry = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
      if (geometry && !geometry.userData.shared) geometry.dispose();
    }
  });
}
