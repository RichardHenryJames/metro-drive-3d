/** Streams track, city and station geometry around the train. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import type { Assets } from './assets';
import { CHUNK, City, type Road } from './city';
import { Stations, type StationView } from './stations';
import { Structures } from './structures';
import { Traffic } from './traffic';

export interface Quality {
  name: 'low' | 'medium' | 'high';
  pixelRatio: number;
  shadows: number;
  view: number;
  density: number;
  detail: boolean;
  vehicles: number;
  bloom: boolean;
}

export const QUALITY: Record<Quality['name'], Quality> = {
  low: { name: 'low', pixelRatio: 1, shadows: 0, view: 550, density: 0.55, detail: false, vehicles: 40, bloom: false },
  medium: { name: 'medium', pixelRatio: 1.5, shadows: 1024, view: 850, density: 0.8, detail: false, vehicles: 90, bloom: false },
  high: { name: 'high', pixelRatio: 2, shadows: 2048, view: 1150, density: 1, detail: true, vehicles: 180, bloom: true },
};

export class World {
  readonly group = new THREE.Group();
  readonly city: City;
  private readonly structures: Structures;
  private readonly stations: Stations;
  private readonly traffic: Traffic;
  private readonly chunks = new Map<number, THREE.Group>();
  private readonly stationViews = new Map<number, StationView>();
  private trafficKey = '';

  private readonly track: Track;
  private readonly quality: Quality;

  constructor(track: Track, assets: Assets, quality: Quality) {
    this.track = track;
    this.quality = quality;
    this.city = new City(track, track.line, assets, quality.density);
    this.structures = new Structures(track, assets, quality.detail);
    this.stations = new Stations(track, assets);
    this.traffic = new Traffic(assets, quality.vehicles);
    this.group.add(this.traffic.group);
  }

  /** Chunk indices needed around the train front, nearest first. */
  private wanted(s: number, behindCamera: number): number[] {
    const first = Math.max(0, Math.floor((s - 140 - behindCamera) / CHUNK));
    const last = Math.min(Math.floor(this.track.length / CHUNK), Math.floor((s + this.quality.view * 0.85) / CHUNK));
    const list: number[] = [];
    for (let i = first; i <= last; i++) list.push(i);
    const mid = s / CHUNK;
    return list.sort((a, b) => Math.abs(a + 0.5 - mid) - Math.abs(b + 0.5 - mid));
  }

  private buildChunk(i: number): void {
    const group = new THREE.Group();
    group.add(this.structures.build(i * CHUNK, (i + 1) * CHUNK));
    group.add(this.city.build(i, Math.min(420, this.quality.view * 0.55)));
    group.matrixAutoUpdate = false;
    this.chunks.set(i, group);
    this.group.add(group);
  }

  /** Builds up to `budget` missing chunks; returns how many remain. */
  stream(s: number, budget: number, behind = 0): number {
    const wanted = this.wanted(s, behind);
    const keep = new Set(wanted);
    for (const [i, group] of this.chunks) {
      if (!keep.has(i)) {
        this.group.remove(group);
        dispose(group);
        this.chunks.delete(i);
      }
    }
    const missing = wanted.filter((i) => !this.chunks.has(i));
    for (const i of missing.slice(0, budget)) this.buildChunk(i);

    for (const st of this.track.stations) {
      const distance = st.s - s;
      const near = distance > -400 - behind && distance < this.quality.view;
      const view = this.stationViews.get(st.index);
      if (near && !view && budget > 0) {
        const built = this.stations.build(st);
        this.stationViews.set(st.index, built);
        this.group.add(built.group);
        budget--;
      } else if (!near && view) {
        this.group.remove(view.group);
        view.dispose();
        this.stationViews.delete(st.index);
      }
    }

    const key = [...this.chunks.keys()].sort((a, b) => a - b).join();
    if (key !== this.trafficKey && missing.length <= budget) {
      this.trafficKey = key;
      const roads: Road[] = [];
      for (const i of wanted) roads.push(...(this.city.chunkRoads.get(i) ?? []));
      this.traffic.setRoads(roads, wanted[0] ?? 0);
    }
    return Math.max(0, missing.length - budget);
  }

  station(index: number): StationView | undefined {
    return this.stationViews.get(index);
  }

  update(dt: number, signalGreen: (index: number) => boolean): void {
    this.traffic.update(dt);
    for (const [index, view] of this.stationViews) {
      view.setSignal(signalGreen(index));
      view.crowd.update(dt);
    }
  }

  dispose(): void {
    for (const group of this.chunks.values()) dispose(group);
    for (const view of this.stationViews.values()) view.dispose();
    this.chunks.clear();
    this.stationViews.clear();
    this.group.removeFromParent();
  }
}

function dispose(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.InstancedMesh;
    if (mesh.isInstancedMesh) mesh.dispose();
    else if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh).geometry.userData.shared) (o as THREE.Mesh).geometry.dispose();
  });
}
