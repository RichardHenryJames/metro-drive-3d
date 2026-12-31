/**
 * Stations: platform modules for any train length, train information boards, platform
 * screen doors underground, the concourse with street entrances under elevated
 * platforms, and passengers. Built in time slices.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Track, TrackStation } from '../line/Track';
import { doorOffsets, PLATFORM_MODULE, platformHalf, platformModules } from '../train/layout';
import type { Assets, Prop } from './assets';
import { bake, Builder, LIT, litMaterial, MATTE, METAL, paintOf, SATIN, uberMaterial } from './batch';
import { headingAt, mouth, placement, stationBox, trackFrame } from './structures';
import type { CityStyle } from './styles';
import { advert, canvasTexture, seeded, stationSign } from './textures';

const PLATFORM_Y = 1.12;
/** Platform edge, metres from the track centre. */
const EDGE = 1.52;
const SHIRTS = [0xc0392b, 0x2e86c1, 0xf1c40f, 0x27ae60, 0x8e44ad, 0xecf0f1, 0x2c3e50, 0xe67e22, 0x16a085, 0xd35480, 0x7f8c8d, 0x1a5276];
const HUBS = /Junction|Central|Chowk|Majestic|Vidyalaya|Silk|Jayadeva|Gandhi|Electronic|Rajiv|Kashmere|Howrah|Esplanade|Ameerpet|CSMT|Secretariat|Bus/i;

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

/** Passengers as instanced meshes (one per model part). */
export class Crowd {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[][];
  readonly people: Person[] = [];
  private readonly track: Track;
  private readonly dirty = new Set<number>();
  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly position = new THREE.Vector3();
  private readonly scale = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  onExchange?: () => void;

  constructor(track: Track, models: Prop[], capacity: number, material: THREE.Material) {
    this.track = track;
    this.meshes = models.map((parts) =>
      parts.map((part) => {
        const mesh = new THREE.InstancedMesh(part.geometry, material, capacity);
        mesh.userData.tint = part.tint;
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
      if (mesh.userData.tint) mesh.setColorAt(index, color);
    }
    const person = { ...p, index, heading: headingAt(this.track, p.s) + (p.lateral < 0 ? -1 : 1) * (Math.PI / 2) };
    this.people.push(person);
    this.place(person);
    return person;
  }

  private place(p: Person): void {
    const pos = this.track.position(p.s, p.lateral, PLATFORM_Y, this.position);
    const scale = p.state === 'gone' ? 0 : 1;
    this.quaternion.setFromAxisAngle(this.up, p.heading);
    this.matrix.compose(pos as THREE.Vector3, this.quaternion, this.scale.setScalar(scale));
    for (const mesh of this.meshes[p.model]) mesh.setMatrixAt(p.index, this.matrix);
    this.dirty.add(p.model);
  }

  /** Passengers on the platform walk to the doors while others get off. */
  exchange(front: number, side: 'L' | 'R', seconds: number): void {
    this.onExchange?.();
    const edge = side === 'L' ? -1.45 : 1.45;
    const outer = side === 'L' ? -1 : 1;
    const doors: number[] = [];
    for (let car = 0; car < this.track.cars; car++) for (const o of doorOffsets(car, this.track.cars)) doors.push(front - o);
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
        p.heading = headingAt(this.track, p.s) + Math.atan2(-dl, ds) + Math.sin(p.s * 9) * 0.05;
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
  update(dt: number, front: number): void;
  dispose(): void;
}

interface ModulePart {
  solid: THREE.BufferGeometry | null;
  rest: { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial }[];
}

interface Screens {
  frames: THREE.InstancedMesh;
  glass: THREE.InstancedMesh;
  /** Each leaf: track, platform direction, chainage of its opening and sliding direction. */
  panels: { opposite: boolean; out: number; s: number; dir: number }[];
}

export class Stations {
  private readonly signs = new Map<string, THREE.MeshStandardMaterial>();
  private readonly adverts = new Map<number, THREE.MeshStandardMaterial>();
  private readonly parts = new Map<string, ModulePart>();
  private readonly glass = new THREE.MeshStandardMaterial({ color: 0x6d93a8, metalness: 0.5, roughness: 0.05, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  private readonly concrete: THREE.Material;
  private readonly logo: THREE.MeshStandardMaterial;
  private readonly psdFrame: THREE.BufferGeometry;
  private readonly psdGlass: THREE.BufferGeometry;
  private readonly track: Track;
  private readonly assets: Assets;
  private readonly style: CityStyle;
  /** A flyover occupies the space under this stretch, so there is no room for a concourse. */
  private readonly blocked: (s: number, reach: number) => boolean;

  constructor(track: Track, assets: Assets, style: CityStyle, blocked: (s: number, reach: number) => boolean) {
    this.track = track;
    this.assets = assets;
    this.style = style;
    this.blocked = blocked;
    this.concrete = Object.assign(assets.materials.concrete.clone(), { side: THREE.DoubleSide });
    const colour = new THREE.Color(track.line.color).getHex();
    for (const [prefix, model] of [['station', assets.station], ['station_ug', assets.stationUg]] as const) {
      model.updateMatrixWorld(true);
      for (const child of model.children) {
        const baked = bake(
          child,
          (m) => m.name === 'sign' || m.name === 'advert',
          (m) => {
            const p = paintOf(m);
            if (m.name === 'accent') return { ...p, color: colour };
            // Underground platforms are lit from their own ceiling.
            return prefix === 'station_ug' && !p.surface[3] ? { ...p, surface: [p.surface[0], p.surface[1], 0, 0.05] as const } : p;
          },
        );
        baked.solid?.applyMatrix4(child.matrixWorld);
        for (const r of baked.rest) r.geometry.applyMatrix4(child.matrixWorld);
        this.parts.set(`${prefix}/${child.name}`, baked);
      }
    }
    // A generic metro roundel for entrance signs.
    const logo = canvasTexture(128, 128, (g) => {
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = track.line.color;
      g.lineWidth = 16;
      g.beginPath();
      g.arc(64, 64, 48, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#14213d';
      g.font = '900 64px "Segoe UI", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('M', 64, 68);
    });
    this.logo = new THREE.MeshStandardMaterial({ map: logo, emissive: 0xffffff, emissiveMap: logo, emissiveIntensity: 0.35 });
    // One sliding leaf of a platform screen door: frame and glass, standing on the platform.
    const frame = new Builder().paint(0xc7ccd1, METAL);
    for (const x of [-0.49, 0.49]) frame.box(0, 1.14, x, 0.06, 2.2, 0.04);
    for (const y of [0.1, 1.05, 2.2]) frame.box(0, y, 0, 0.05, y === 1.05 ? 0.04 : 0.1, 0.98, 0, 'none');
    frame.paint(0x2a2d31, SATIN).box(0, 1.05, 0.38, 0.07, 0.4, 0.04, 0, 'none');
    this.psdFrame = frame.build()!;
    this.psdFrame.userData.shared = true;
    this.psdGlass = new THREE.PlaneGeometry(0.96, 2.1).rotateY(Math.PI / 2).translate(0, 1.15, 0);
    this.psdGlass.userData.shared = true;
    // Drawn up front: the first text in each script is slow and would hitch mid-ride.
    for (let i = 0; i < Math.min(8, track.stations.length); i++) this.advertMaterial(i);
  }

  private signMaterial(station: TrackStation, gltf: boolean): THREE.MeshStandardMaterial {
    const key = `${station.name}:${gltf}`;
    let material = this.signs.get(key);
    if (!material) {
      const map = stationSign(station.name, station.kn, this.track.line.color, station.uc, gltf);
      material = new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.55 });
      this.signs.set(key, material);
    }
    return material;
  }

  private advertMaterial(i: number): THREE.MeshStandardMaterial {
    let material = this.adverts.get(i);
    if (!material) {
      const map = advert(i, 512, 256, true, this.style.language);
      material = new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.15 });
      this.adverts.set(i, material);
    }
    return material;
  }

  *build(station: TrackStation): Generator<void, StationView, void> {
    const track = this.track;
    const group = new THREE.Group();
    const under = track.structure(station.s) === 'tunnel';
    const island = station.side === 'R';
    const modules = platformModules(track.cars);
    const half = platformHalf(track.cars);
    const prefix = under ? 'station_ug' : 'station';
    const names = [prefix, 'sign_a', 'sign_b'];
    if (!island) names.push(`${prefix}_back`);
    else if (under) names.push('station_ug_wall', 'sign_wall');

    const solid = new Builder();
    const buckets = new Map<THREE.MeshStandardMaterial, THREE.BufferGeometry[]>();
    const benches: number[] = [];
    for (let k = 0; k < modules; k++) {
      const s = station.s - half + PLATFORM_MODULE * (k + 0.5);
      const heading = headingAt(track, s);
      const player = track.position(s);
      const other = track.opposite(s);
      // The module's platform is on its +X (left); turning it half round puts it on the right.
      const placements = [
        placement(player.x, player.y, player.z, heading + (island ? Math.PI : 0)),
        placement(other.x, other.y, other.z, heading + (island ? 0 : Math.PI)),
      ];
      for (const matrix of placements) {
        for (const name of names) {
          const part = this.parts.get(`${prefix}/${name}`) ?? this.parts.get(`station/${name}`);
          if (!part) continue;
          if (part.solid) solid.baked(part.solid, matrix);
          for (const { geometry, material } of part.rest) {
            const m = material.name === 'sign' ? this.signMaterial(station, true) : material.name === 'advert' ? this.advertMaterial(station.index % 8) : material;
            let list = buckets.get(m);
            if (!list) buckets.set(m, (list = []));
            list.push(geometry.clone().applyMatrix4(matrix));
          }
        }
        yield;
      }
      benches.push(s);
    }
    const add = (mesh: THREE.Mesh | null) => mesh && group.add(mesh);
    add(solid.mesh(under ? uberMaterial() : litMaterial(), !under));
    for (const [material, list] of buckets) {
      const merged = mergeGeometries(list);
      for (const g of list) g.dispose();
      if (merged) add(new THREE.Mesh(merged, material));
    }
    yield;

    const extra = new Builder();
    const glazing = new Builder();
    this.platformEnds(extra, station, half);
    let screens: Screens | undefined;
    if (under) {
      this.endWalls(group, station, half);
      screens = this.screenDoors(group, extra, glazing, station, half);
    } else {
      this.stairwells(extra, glazing, station, half);
      yield;
      this.concourse(group, extra, glazing, station, half);
    }
    yield;
    add(extra.mesh(litMaterial(), !under));
    add(glazing.mesh(this.glass, false, false));
    const boards = this.boards(group, station, half);
    yield;

    const crowd = new Crowd(track, [this.assets.props.person_a, this.assets.props.person_b], 160, litMaterial());
    this.populate(crowd, station, half);
    group.add(crowd.group);
    this.seatPassengers(group, station, benches, under);
    yield;

    const lamp = new THREE.MeshBasicMaterial({ color: 0xff2a1f });
    this.signal(group, station, lamp);

    let psdTarget = 0;
    let psdOpen = 0;
    if (screens) crowd.onExchange = () => (psdTarget = 1);
    let timer = 0;
    let shown = '';
    return {
      station,
      group,
      crowd,
      setSignal: (green) => {
        lamp.color.set(green ? 0x2bff6a : 0xff2a1f);
        if (green) psdTarget = 0;
      },
      update: (dt, front) => {
        if (screens && psdOpen !== psdTarget) {
          psdOpen = psdTarget > psdOpen ? Math.min(psdTarget, psdOpen + dt / 1.6) : Math.max(psdTarget, psdOpen - dt / 1.6);
          this.placeScreens(screens, THREE.MathUtils.smoothstep(psdOpen, 0, 1));
        }
        timer -= dt;
        if (timer > 0) return;
        timer = 1;
        const lines = this.departures(station, front);
        if (lines.join() === shown) return;
        shown = lines.join();
        boards.draw(lines);
      },
      dispose: () => {
        group.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if ((mesh as THREE.InstancedMesh).isInstancedMesh) (mesh as THREE.InstancedMesh).dispose();
          else if (mesh.isMesh && !mesh.geometry.userData.shared) mesh.geometry.dispose();
        });
        boards.dispose();
        lamp.dispose();
      },
    };
  }

  /** Destination rows for the information boards. */
  private departures(station: TrackStation, front: number): string[] {
    const track = this.track;
    const distance = track.stopPoint(station.index) - front;
    const last = track.stations.length - 1;
    const minutes = (d: number) => `${Math.max(1, Math.ceil(d / 600 + 0.3))} min`;
    const eta = Math.abs(distance) < 4 ? 'BOARDING' : distance > 0 ? (distance < 250 ? 'ARRIVING' : minutes(distance)) : distance > -250 ? 'DEPARTED' : minutes(3600);
    const to = station.index === last ? 'Terminating' : track.stations[last].name;
    const kn = station.index === last ? '' : (track.stations[last].kn ?? '');
    return [to, kn, eta, track.stations[0].name, `${3 + (station.index % 4)} min`];
  }

  private boards(group: THREE.Group, station: TrackStation, half: number): { draw(lines: string[]): void; dispose(): void } {
    const texture = canvasTexture(512, 192, () => {});
    const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
    const track = this.track;
    const side = station.side === 'L' ? -1 : 1;
    const frame = new Builder();
    const faces: THREE.BufferGeometry[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const offset = Math.min(22, half - 10);
    for (const opposite of [false, true]) {
      for (const along of [-offset, offset]) {
        const s = station.s + along;
        const f = trackFrame(track, s, opposite);
        // Toward the platform: player platforms are `side`; the opposite track mirrors side platforms.
        const out = opposite ? (station.side === 'L' ? 1 : -1) : side;
        const lateral = out * 3.3;
        const x = f.x + f.rx * lateral;
        const z = f.z + f.rz * lateral;
        const heading = headingAt(track, s);
        frame.paint(0x17191d, SATIN).box(x, f.y + 3.62, z, 0.12, 0.84, 2.16, heading, 'none');
        for (const h of [-0.9, 0.9]) {
          const dir = track.tangent(s);
          frame.paint(0x3a3c40, METAL).box(x + dir.x * h, f.y + 4.45, z + dir.z * h, 0.04, 0.82, 0.04);
        }
        for (const face of [-1, 1]) {
          const geometry = new THREE.PlaneGeometry(2.04, 0.76);
          const nx = f.rx * face;
          const nz = f.rz * face;
          geometry.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(nx, nz)));
          geometry.translate(x + nx * 0.065, f.y + 3.62, z + nz * 0.065);
          faces.push(geometry);
        }
      }
    }
    const merged = mergeGeometries(faces);
    for (const g of faces) g.dispose();
    if (merged) group.add(new THREE.Mesh(merged, material));
    const housing = frame.mesh();
    if (housing) group.add(housing);
    const colour = this.track.line.color;
    return {
      draw: ([to, kn, eta, back, wait]) => {
        const g = (texture.image as HTMLCanvasElement).getContext('2d')!;
        g.fillStyle = '#06080d';
        g.fillRect(0, 0, 512, 192);
        g.fillStyle = colour;
        g.fillRect(0, 0, 512, 40);
        g.fillStyle = '#000';
        g.textBaseline = 'middle';
        g.font = '800 24px "Segoe UI", sans-serif';
        g.textAlign = 'left';
        g.fillText('NEXT TRAINS', 14, 21);
        g.textAlign = 'right';
        g.fillText(this.track.line.name.toUpperCase(), 498, 21, 260);
        const row = (y: number, platform: string, name: string, local: string, time: string) => {
          g.textAlign = 'left';
          g.fillStyle = '#fff';
          g.font = '700 22px "Segoe UI", sans-serif';
          g.fillText(platform, 14, y);
          g.fillStyle = '#ffb020';
          g.font = '700 28px "Segoe UI", sans-serif';
          g.fillText(name, 48, y - (local ? 10 : 0), 330);
          if (local) {
            g.font = '600 22px "Noto Sans Kannada", "Noto Sans Devanagari", "Nirmala UI", sans-serif';
            g.fillText(local, 48, y + 20, 330);
          }
          g.textAlign = 'right';
          g.fillStyle = time === 'ARRIVING' || time === 'BOARDING' ? '#3cff8a' : '#ffb020';
          g.font = '800 30px "Segoe UI", sans-serif';
          g.fillText(time, 498, y, 130);
        };
        row(84, '1', to, kn, eta);
        row(154, '2', back, '', wait);
        texture.needsUpdate = true;
      },
      dispose: () => {
        texture.dispose();
        material.dispose();
      },
    };
  }

  /** Railings closing both ends of each platform. */
  private platformEnds(builder: Builder, station: TrackStation, half: number): void {
    const track = this.track;
    const side = station.side === 'L' ? -1 : 1;
    for (const end of [-1, 1]) {
      const s = station.s + end * (half - 0.05);
      const heading = headingAt(track, s);
      for (const opposite of [false, true]) {
        const f = trackFrame(track, s, opposite);
        const out = opposite ? (station.side === 'L' ? 1 : -1) : side;
        const at = (lateral: number, y: number): [number, number, number] => [f.x + f.rx * lateral, f.y + y, f.z + f.rz * lateral];
        const [x, y, z] = at(out * (EDGE + 2.4), PLATFORM_Y + 1.05);
        builder.paint(0xb8bec4, METAL).box(x, y, z, 3.6, 0.07, 0.07, heading);
        for (let l = EDGE + 0.6; l <= EDGE + 4.2; l += 0.6) {
          const [px, py, pz] = at(out * l, PLATFORM_Y + 0.52);
          builder.box(px, py, pz, 0.04, 1.05, 0.04, heading);
        }
      }
    }
  }

  /** Stair and escalator wells down to the concourse, behind glass balustrades. */
  private stairwells(builder: Builder, glazing: Builder, station: TrackStation, half: number): void {
    const track = this.track;
    const side = station.side === 'L' ? -1 : 1;
    for (const along of [-half * 0.45, half * 0.4]) {
      for (const opposite of [false, true]) {
        if (station.side === 'R' && opposite) continue;
        const s = station.s + along;
        const out = opposite ? 1 : side;
        const heading = headingAt(track, s);
        const t = track.tangent(s);
        const f = trackFrame(track, s, opposite);
        const lateral = out * (EDGE + 3.3);
        const x = f.x + f.rx * lateral;
        const z = f.z + f.rz * lateral;
        const y = f.y + PLATFORM_Y;
        builder.paint(0x1b1c1f, MATTE).box(x, y + 0.008, z, 1.5, 0.016, 5.4, heading);
        for (let k = 0; k < 7; k++) {
          const at = -2.3 + k * 0.6;
          builder.paint(0x8d8a84, MATTE).box(x + t.x * at, y + 0.022 + (6 - k) * 0.001, z + t.z * at, 1.5, 0.008, 0.08 + k * 0.02, heading);
        }
        for (const [across, length, offset] of [[0.8, 5.5, 0], [-0.8, 5.5, 0], [0, 1.6, -2.75]] as const) {
          const px = x + f.rx * across + t.x * offset;
          const pz = z + f.rz * across + t.z * offset;
          const [sx, sz] = across ? [0.03, length] : [length, 0.03];
          glazing.paint(0x9fc4d8).box(px, y + 0.55, pz, sx, 0.9, sz, heading);
          builder.paint(0xd4d8dc, METAL).box(px, y + 1.02, pz, across ? 0.07 : length, 0.06, across ? length : 0.07, heading, 'none');
        }
        // Escalator rail ends rising out of the well.
        builder.paint(0x25272b, SATIN).box(x + t.x * 2.95, y + 0.55, z + t.z * 2.95, 0.12, 0.14, 0.8, heading, 'none');
      }
    }
  }

  private signal(group: THREE.Group, station: TrackStation, lamp: THREE.MeshBasicMaterial): void {
    const track = this.track;
    const stop = track.stopPoint(station.index) + 11;
    const side = station.side === 'L' ? 2.15 : -2.15;
    const base = track.position(stop, side, 1.6);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), this.assets.materials.darkMetal);
    post.position.set(base.x, base.y, base.z);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.18), this.assets.materials.darkMetal);
    head.position.set(base.x, base.y + 1.75, base.z);
    head.rotation.y = headingAt(track, stop);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), lamp);
    const t = track.tangent(stop);
    bulb.position.set(base.x - t.x * 0.1, base.y + 1.75, base.z - t.z * 0.1);
    group.add(post, head, bulb);
  }

  /** Headwalls with tunnel mouths, plus the box walls and roof beyond the platform ends. */
  private endWalls(group: THREE.Group, station: TrackStation, half: number): void {
    const track = this.track;
    const box = stationBox(track);
    for (const sign of [-1, 1]) {
      const s = station.s + sign * box;
      const p = track.position(s);
      const o = track.opposite(s);
      const gap = Math.hypot(o.x - p.x, o.z - p.z);
      const width = gap / 2 + 6.2;
      const shape = new THREE.Shape();
      shape.moveTo(-width, -0.4);
      shape.lineTo(width, -0.4);
      shape.lineTo(width, 5.3);
      shape.lineTo(-width, 5.3);
      for (const x of [-gap / 2, gap / 2]) {
        const hole = new THREE.Path();
        hole.absarc(x, 1.9, 2.85, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
      const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape, 32), this.concrete);
      wall.position.set((p.x + o.x) / 2, p.y, (p.z + o.z) / 2);
      wall.rotation.y = headingAt(track, s);
      group.add(wall, mouth(wall, -gap / 2, sign * 0.4));

      const length = box - half;
      if (length < 0.5) continue;
      const mid = station.s + sign * (half + length / 2);
      const mp = track.position(mid);
      const mo = track.opposite(mid);
      const span = new THREE.Group();
      span.position.set((mp.x + mo.x) / 2, mp.y, (mp.z + mo.z) / 2);
      span.rotation.y = headingAt(track, mid);
      const side = Math.hypot(mo.x - mp.x, mo.z - mp.z) / 2 + 6.2;
      for (const [w, h, x, y] of [[side * 2, 0.3, 0, 5.15], [0.3, 5.6, -side, 2.3], [0.3, 5.6, side, 2.3]]) {
        const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, length + 0.5), this.assets.materials.concrete);
        piece.position.set(x, y, 0);
        span.add(piece);
      }
      group.add(span);
    }
  }

  /** Glass screens along the platform edges with doors matching the train's. */
  private screenDoors(group: THREE.Group, builder: Builder, glazing: Builder, station: TrackStation, half: number): Screens {
    const track = this.track;
    const side = station.side === 'L' ? -1 : 1;
    const openings: number[] = [];
    for (let car = 0; car < track.cars; car++) for (const o of doorOffsets(car, track.cars)) openings.push(station.s + track.trainLength / 2 - o);
    openings.sort((a, b) => a - b);
    const colour = new THREE.Color(track.line.color).getHex();
    const panels: Screens['panels'] = [];
    for (const opposite of [false, true]) {
      const out = opposite ? (station.side === 'L' ? 1 : -1) : side;
      const at = (s: number, y: number): [number, number, number, number] => {
        const f = trackFrame(track, s, opposite);
        return [f.x + f.rx * out * (EDGE + 0.1), f.y + y, f.z + f.rz * out * (EDGE + 0.1), headingAt(track, s)];
      };
      // Header beam with a line-colour band.
      for (let s = station.s - half + 2; s < station.s + half; s += 4) {
        const [x, y, z, yaw] = at(s, 3.52);
        builder.paint(0x2b2e33, SATIN).box(x, y, z, 0.16, 0.34, 4.04, yaw, 'none');
        builder.paint(colour, SATIN).box(x, y + 0.04, z, 0.18, 0.1, 4.05, yaw, 'none');
      }
      let from = station.s - half;
      for (const centre of [...openings, station.s + half + 1]) {
        const to = Math.min(centre - 1.02, station.s + half);
        // Fixed panes between doors.
        const pieces = Math.max(0, Math.ceil((to - from) / 2.4));
        for (let k = 0; k < pieces; k++) {
          const a = from + ((to - from) * k) / pieces;
          const b = from + ((to - from) * (k + 1)) / pieces;
          const [x, y, z, yaw] = at((a + b) / 2, 2.25);
          glazing.paint(0xa8cadc).box(x, y, z, 0.02, 2.2, b - a - 0.06, yaw, 'none');
          const [px, py, pz] = at(a, 2.25);
          builder.paint(0xc7ccd1, METAL).box(px, py, pz, 0.07, 2.24, 0.06, yaw);
        }
        if (centre <= station.s + half) {
          for (const dir of [-1, 1]) {
            panels.push({ opposite, out, s: centre, dir });
            const [x, y, z, yaw] = at(centre + dir * 1.02, 2.25);
            builder.paint(0xc7ccd1, METAL).box(x, y, z, 0.09, 2.24, 0.08, yaw);
          }
        }
        from = centre + 1.02;
      }
    }
    const frames = new THREE.InstancedMesh(this.psdFrame, uberMaterial(), panels.length);
    const glass = new THREE.InstancedMesh(this.psdGlass, this.glass, panels.length);
    const screens = { frames, glass, panels };
    this.placeScreens(screens, 0);
    frames.computeBoundingSphere();
    glass.computeBoundingSphere();
    group.add(frames, glass);
    return screens;
  }

  private placeScreens(screens: Screens, open: number): void {
    const track = this.track;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    const up = new THREE.Vector3(0, 1, 0);
    screens.panels.forEach((panel, i) => {
      // Doors on the track without a train stay shut.
      const slide = panel.opposite ? 0 : open;
      const s = panel.s + panel.dir * (0.5 + slide * 0.95);
      const f = trackFrame(track, s, panel.opposite);
      const lateral = panel.out * (EDGE + 0.12 + slide * 0.02);
      position.set(f.x + f.rx * lateral, f.y + PLATFORM_Y, f.z + f.rz * lateral);
      quaternion.setFromAxisAngle(up, headingAt(track, s));
      matrix.compose(position, quaternion, one);
      screens.frames.setMatrixAt(i, matrix);
      screens.glass.setMatrixAt(i, matrix);
    });
    screens.frames.instanceMatrix.needsUpdate = true;
    screens.glass.instanceMatrix.needsUpdate = true;
  }

  /** The ticketing level under an elevated station, with stairs and escalators to the street. */
  private concourse(group: THREE.Group, builder: Builder, glazing: Builder, station: TrackStation, half: number): void {
    const track = this.track;
    const s = station.s;
    const heading = headingAt(track, s);
    const p = track.position(s);
    const o = track.opposite(s);
    const gap = Math.hypot(o.x - p.x, o.z - p.z);
    const ground = track.groundAt(s);
    const width = station.side === 'L' ? gap / 2 + 5.7 : gap / 2 + 2.2;
    const cx = (p.x + o.x) / 2;
    const cz = (p.z + o.z) / 2;
    const right = { x: -Math.cos(heading), z: Math.sin(heading) };
    const forward = { x: Math.sin(heading), z: Math.cos(heading) };
    const box = (lateral: number, along: number, y: number, w: number, h: number, d: number, target = builder) =>
      target.box(cx + right.x * lateral + forward.x * along, y, cz + right.z * lateral + forward.z * along, w, h, d, heading, 'none');
    const colour = new THREE.Color(track.line.color).getHex();
    const length = Math.min(half * 1.3, 84);
    if (this.blocked(s, length / 2)) return;
    const floor = p.y - 7.9;
    const roof = p.y - 4.5;
    if (floor - ground > 1.8) {
      builder.paint(0xd6d3cb, MATTE);
      box(0, 0, floor + 0.15, width * 2, 0.3, length);
      box(0, 0, roof - 0.15, width * 2 + 0.3, 0.3, length + 0.3);
      builder.paint(colour, SATIN);
      box(0, 0, roof + 0.02, width * 2 + 0.34, 0.2, length + 0.34);
      for (const side of [-1, 1]) {
        builder.paint(0xe8e6df, MATTE);
        box(side * (width - 0.08), 0, floor + 0.8, 0.16, 1.0, length);
        for (let along = -length / 2; along <= length / 2 + 0.1; along += 3) {
          builder.paint(0x8e969d, METAL);
          box(side * width, along, (floor + roof) / 2 + 0.2, 0.12, roof - floor - 0.4, 0.14);
        }
        glazing.paint(0x8fb6cc);
        box(side * (width - 0.06), 0, (floor + 1.3 + roof - 0.3) / 2, 0.04, roof - floor - 1.6, length - 0.1, glazing);
      }
      for (const end of [-1, 1]) {
        builder.paint(0xd9d6ce, MATTE);
        box(0, end * (length / 2 - 0.1), (floor + roof) / 2, width * 2, roof - floor, 0.2);
      }
      // Ticket gates, a counter and ceiling lights seen through the glazing.
      for (let lateral = -width + 1.2; lateral <= width - 1.2; lateral += 1.15) {
        builder.paint(0xb9bfc4, METAL);
        box(lateral, 4, floor + 0.8, 0.22, 1.0, 1.4);
        builder.paint(0x2ecc71, LIT);
        box(lateral, 3.3, floor + 1.34, 0.18, 0.05, 0.05);
      }
      builder.paint(colour, SATIN);
      box(0, -10, floor + 0.85, Math.min(width * 1.4, 8), 1.1, 1.2);
      builder.paint(0xfff6e0, LIT);
      for (const lateral of [-width / 2, width / 2]) box(lateral, 0, roof - 0.32, 0.18, 0.04, length - 4);
      builder.paint(0xb6b0a4, MATTE);
      for (const along of [-length * 0.36, 0, length * 0.36]) {
        for (const lateral of [-width + 1, width - 1]) box(lateral, along, (floor + ground) / 2, 1.0, floor - ground, 1.0);
      }
    }

    // Street entrances: stairs with an escalator alongside, rising from the footpath.
    const rise = Math.max(0, floor + 0.3 - ground);
    if (rise > 2) {
      const run = rise * 1.75;
      const steps = Math.ceil(rise / 0.18);
      const point = (lateral: number, along: number, y: number): [number, number, number] => [cx + right.x * lateral + forward.x * along, y, cz + right.z * lateral + forward.z * along];
      // A strip between two along/height pairs, drawn from above and below.
      const slope = (l0: number, l1: number, a0: number, y0: number, a1: number, y1: number) => {
        const [p, q, r, t] = [point(l0, a0, y0), point(l1, a0, y0), point(l1, a1, y1), point(l0, a1, y1)];
        builder.quad(...p, ...q, ...r, ...t);
        builder.quad(...t, ...r, ...q, ...p);
      };
      for (const side of [-1, 1]) {
        const lateral = side * (width + 2.4);
        for (const [dir, start] of [[1, -length / 2 - run + 4], [-1, length / 2 + run - 4]] as const) {
          for (let k = 0; k < steps; k++) {
            const along = start + dir * ((k + 0.5) * run) / steps;
            const top = ground + ((k + 1) * rise) / steps;
            builder.paint(k % 2 ? 0xa7a299 : 0xb5b0a6, MATTE);
            box(lateral - side * 0.55, along, top - 0.12, 2.0, 0.24, run / steps + 0.02);
          }
          const end = start + dir * run;
          // Escalator ramp with its handrails, under a canopy following the slope.
          const esc = lateral + side * 1.15;
          builder.paint(0x45484d, METAL);
          slope(esc - 0.5, esc + 0.5, start, ground + 0.05, end, floor + 0.35);
          builder.paint(0x1d1e21, SATIN);
          for (const edge of [-0.55, 0.55]) slope(esc + edge - 0.05, esc + edge + 0.05, start, ground + 0.95, end, floor + 1.25);
          builder.paint(colour, SATIN);
          slope(lateral - 1.7, lateral + 2.2, start, ground + 3.0, end, floor + 3.3);
          for (let k = 0; k <= 3; k++) {
            const along = start + (dir * run * k) / 3;
            const y = ground + (rise * k) / 3;
            builder.paint(0x8e969d, METAL);
            for (const edge of [-1.65, 2.15]) box(lateral + side * edge, along, y + 1.5, 0.12, 3.0, 0.12);
          }
          // Entrance roundel by the foot of the stairs.
          const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), this.logo);
          const sa = start - dir * 1.2;
          sign.position.set(cx + right.x * lateral + forward.x * sa, ground + 3.4, cz + right.z * lateral + forward.z * sa);
          sign.rotation.y = heading + (dir > 0 ? Math.PI : 0);
          group.add(sign);
          builder.paint(0x3a3c40, METAL);
          box(lateral, sa, ground + 1.5, 0.12, 3.0, 0.12);
        }
        // Landing into the concourse and a glazed lift shaft.
        builder.paint(0xd0ccc3, MATTE);
        box(side * (width + 1.6), -length / 2 + 4, floor + 0.15, 3.4, 0.3, 3.4);
        box(side * (width + 1.6), length / 2 - 4, floor + 0.15, 3.4, 0.3, 3.4);
      }
      builder.paint(0x9aa1a8, METAL);
      box(-width - 2.2, 8, ground + (roof - ground) / 2, 2.1, roof - ground, 0.12);
      box(-width - 2.2, 10, ground + (roof - ground) / 2, 2.1, roof - ground, 0.12);
      glazing.paint(0x8fb6cc);
      box(-width - 2.2, 9, ground + (roof - ground) / 2, 2.0, roof - ground, 1.9, glazing);
    }

    const sign = this.signMaterial(station, false);
    for (const side of [-1, 1]) {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.85), sign);
      face.position.set(cx + right.x * side * (width + 0.2), roof + 0.25, cz + right.z * side * (width + 0.2));
      face.rotation.y = heading - side * (Math.PI / 2);
      group.add(face);
    }
  }

  private populate(crowd: Crowd, station: TrackStation, half: number): void {
    const rnd = seeded(station.index * 977 + 13);
    const playerSide = station.side === 'L' ? -1 : 1;
    const hub = HUBS.test(station.name);
    const scale = this.track.cars / 6;
    const count = station.uc ? 0 : Math.round((hub ? 62 : 36) * scale);
    for (let i = 0; i < count; i++) {
      const s = station.s + (rnd() - 0.5) * (half * 2 - 6);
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
    for (let i = 0; i < (station.uc ? 0 : Math.round(16 * scale)); i++) {
      const s = station.s + (rnd() - 0.5) * (half * 2 - 10);
      const off = 2.3 + rnd() * 2.2;
      const lateral = station.side === 'L' ? gap + off : gap - off;
      crowd.add({ s, lateral, model: i % 2, state: 'waiting', targetS: s, targetLateral: lateral, delay: 0, speed: 0 }, SHIRTS[Math.floor(rnd() * SHIRTS.length)]);
    }
  }

  /** People resting on the benches at the back of the platforms. */
  private seatPassengers(group: THREE.Group, station: TrackStation, benches: number[], under: boolean): void {
    if (station.uc) return;
    const track = this.track;
    const rnd = seeded(station.index * 631 + 5);
    const side = station.side === 'L' ? -1 : 1;
    const back = under ? EDGE + 3.75 : EDGE + 3.1;
    const spots: [THREE.Matrix4, number][] = [];
    for (const s of benches) {
      for (const opposite of [false, true]) {
        const out = opposite ? (station.side === 'L' ? 1 : -1) : side;
        for (const seat of [-0.55, 0, 0.55]) {
          if (rnd() > 0.28) continue;
          const at = s + seat + (under ? 0.3 : 0);
          const f = trackFrame(track, at, opposite);
          // Facing the track.
          const yaw = Math.atan2(-f.rx * out, -f.rz * out);
          spots.push([placement(f.x + f.rx * out * back, f.y + PLATFORM_Y, f.z + f.rz * out * back, yaw), rnd() < 0.5 ? 0 : 1]);
        }
      }
    }
    const models = [this.assets.props.person_sit_a, this.assets.props.person_sit_b];
    const colour = new THREE.Color();
    models.forEach((parts, model) => {
      const matrices = spots.filter(([, m]) => m === model).map(([m]) => m);
      if (!matrices.length) return;
      for (const part of parts) {
        const mesh = new THREE.InstancedMesh(part.geometry, litMaterial(), matrices.length);
        matrices.forEach((m, i) => {
          mesh.setMatrixAt(i, m);
          if (part.tint) mesh.setColorAt(i, colour.set(SHIRTS[Math.floor(rnd() * SHIRTS.length)]));
        });
        mesh.computeBoundingSphere();
        group.add(mesh);
      }
    });
  }

  dispose(): void {
    for (const material of [...this.signs.values(), ...this.adverts.values(), this.logo]) {
      material.map?.dispose();
      material.dispose();
    }
    this.glass.dispose();
    this.concrete.dispose();
    for (const part of this.parts.values()) {
      part.solid?.dispose();
      for (const r of part.rest) r.geometry.dispose();
    }
  }
}
