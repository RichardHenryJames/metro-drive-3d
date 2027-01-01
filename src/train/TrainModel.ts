/**
 * The train: cars placed on the track, doors, lights, passengers, the coach interior and
 * the live cab. Identical parts of all cars are instanced, so 9 cars cost like 3.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Track } from '../line/Track';
import { capacityOf } from '../physics/train';
import type { Assets, Prop } from '../world/assets';
import { bake, paintOf, uberMaterial } from '../world/batch';
import { canvasTexture, seeded } from '../world/textures';
import { adStrip, board, drawLed, drawRouteMap, WindowRain, type Board } from './interior';
import { CAB_DOORS, carOffset, MID_DOORS, TUNNEL_WIRE_HEIGHT, WIRE_HEIGHT } from './layout';

const BOGIE = 7.25;
const FLOOR = 1.13;
/** Gauge the bogie model is built for. */
const MODEL_GAUGE = 1.435;
/** Height of the pantograph base on the roof. */
const PANTO_BASE = 4.02;
/** Wiper angle from vertical when parked (almost flat along the sill). */
const WIPER_REST = -1.5;
/** The passenger's eye, seated by the window of a middle car. */
const SEAT = new THREE.Vector3(0.93, 2.39, 0.55);
const INTERIOR = /^(interior_panel|seat|seat_priority|floor|floor_door|pole|strap|alarm_red)$/;
const DOOR_SIDES = ['L', 'R'] as const;

export interface CabState {
  speed: number;
  permitted: number;
  notch: number;
  emergency: boolean;
  atp: boolean;
  doorOpen: number;
  doorSide: 'L' | 'R' | null;
  requestSide: 'L' | 'R' | null;
  passengers: number;
  nextName: string;
  nextKn?: string;
  destination: string;
  destinationKn?: string;
  distance: number;
  clock: number;
  lineName: string;
  lineColor: string;
  wipers: boolean;
  rain: number;
  night: number;
}

export const formatClock = (seconds: number) => {
  const s = Math.floor(seconds) % 86400;
  return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`;
};

interface Coach {
  node: THREE.Object3D;
  cab: boolean;
  reversed: boolean;
}

interface Body {
  solid: THREE.BufferGeometry;
  glass: THREE.BufferGeometry;
  /** UV-mapped panels by material name. */
  panels: Map<string, THREE.BufferGeometry>;
}

interface Coaches {
  cab: Body;
  mid: Body;
  /** Door leaves centred on the door: front leaf (a) and rear leaf (b) of the left side. */
  doors: { solid: THREE.BufferGeometry; glass: THREE.BufferGeometry }[];
  wheels: THREE.BufferGeometry;
  pantograph: THREE.BufferGeometry;
  headlights: THREE.BufferGeometry;
  taillights: THREE.BufferGeometry;
  lampColours: [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial];
}

interface Slot {
  car: number;
  model: number;
  matrix: THREE.Matrix4;
  colour: THREE.Color;
}

const coachCache = new Map<string, Coaches>();
const cabCache = new Map<string, THREE.BufferGeometry>();
let boards: { route: Board; pis: Board; destination: Board; ads: THREE.Texture } | undefined;
/** Only one train runs at a time, and the app drops the old one without disposing it. */
let active: TrainModel | undefined;

function loadCoaches(assets: Assets, livery: string): Coaches {
  let coaches = coachCache.get(livery);
  if (coaches) return coaches;
  const colour = new THREE.Color(livery).getHex();
  const paint = (material: THREE.MeshStandardMaterial) => {
    const p = paintOf(material);
    if (material.name === 'livery') return { ...p, color: colour };
    // The coach interior is lit by its own lamps, more noticeably at night.
    if (INTERIOR.test(material.name)) return { ...p, surface: [p.surface[0], p.surface[1], 0.07, 0.05] as const };
    return p;
  };
  const part = (root: THREE.Group, name: string) => {
    const node = root.getObjectByName(name);
    if (!node) throw new Error(`Train model is missing ${name}`);
    return node;
  };
  const split = (node: THREE.Object3D) => {
    const { solid, rest } = bake(node, undefined, paint);
    const glass = rest.find((r) => r.material.name === 'window_glass');
    return { solid: solid!, glass: glass!.geometry };
  };
  const body = (root: THREE.Group): Body => {
    const byName = new Map<string, THREE.BufferGeometry[]>();
    part(root, 'signs').traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const name = (mesh.material as THREE.Material).name;
      let list = byName.get(name);
      if (!list) byName.set(name, (list = []));
      list.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
    });
    const panels = new Map<string, THREE.BufferGeometry>();
    for (const [name, list] of byName) panels.set(name, mergeGeometries(list)!);
    return { ...split(part(root, 'body')), panels };
  };
  assets.trainCab.updateMatrixWorld(true);
  assets.trainMid.updateMatrixWorld(true);
  const lamps = (names: string[]) => {
    const meshes = names.map((n) => part(assets.trainCab, n) as THREE.Mesh);
    return {
      geometry: mergeGeometries(meshes.map((m) => m.geometry.clone().applyMatrix4(m.matrixWorld)))!,
      material: meshes[0].material as THREE.MeshStandardMaterial,
    };
  };
  const head = lamps(['headlight_0', 'headlight_1']);
  const tail = lamps(['taillight_0', 'taillight_1']);
  coaches = {
    cab: body(assets.trainCab),
    mid: body(assets.trainMid),
    doors: ['door_L_0_a', 'door_L_0_b'].map((name) => {
      const leaf = split(part(assets.trainMid, name));
      for (const g of [leaf.solid, leaf.glass]) g.translate(0, 0, -MID_DOORS[0]);
      return leaf;
    }),
    wheels: bake(part(assets.trainMid, 'wheels'), undefined, paint).solid!,
    pantograph: bake(part(assets.trainMid, 'pantograph'), undefined, paint).solid!,
    headlights: head.geometry,
    taillights: tail.geometry,
    lampColours: [head.material, tail.material],
  };
  coachCache.set(livery, coaches);
  return coaches;
}

export class TrainModel {
  readonly group = new THREE.Group();
  readonly headlight = new THREE.SpotLight(0xfff0d0, 0, 170, 0.4, 1, 1);
  private readonly cars: Coach[] = [];
  private readonly track: Track;
  private readonly doorMeshes: THREE.InstancedMesh[][] = [];
  private readonly wheels: THREE.InstancedMesh;
  private readonly midParts: THREE.InstancedMesh[] = [];
  private readonly cabParts: THREE.InstancedMesh[] = [];
  private readonly shadow: THREE.InstancedMesh;
  private readonly pantographs?: THREE.InstancedMesh;
  private readonly pantographCars: number[] = [];
  private readonly wire: number[] = [];
  private readonly riders: THREE.InstancedMesh[];
  private readonly slots: Slot[] = [];
  private readonly riderTotals = [0, 0, 0, 0];
  private inView: boolean[] = [];
  private readonly sphere = new THREE.Sphere(new THREE.Vector3(), 12);
  private readonly glass = new THREE.MeshStandardMaterial({
    name: 'coach_glass', color: 0x2a3d47, metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.42, depthWrite: false, emissive: 0xffdca8, emissiveIntensity: 0,
  });
  private readonly headMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly rain = new WindowRain(3.4, 1.0);
  private readonly cabRoot: THREE.Object3D;
  private readonly screens: Record<string, THREE.CanvasTexture> = {};
  private readonly rainTexture: THREE.CanvasTexture;
  private lever?: THREE.Object3D;
  private wiper?: THREE.Object3D;
  private eb?: THREE.Object3D;
  private ebHome = 0;
  private readonly doorButtons: Partial<Record<'L' | 'R', THREE.MeshStandardMaterial>> = {};
  private windscreen?: THREE.Object3D;
  private screenTimer = 0;
  private wiperPhase = 0;
  private wiperAngle = WIPER_REST;
  private riderCount = 0;
  private cabView = false;
  private passengerView = false;
  private readonly doorState = { side: null as 'L' | 'R' | null, open: 0 };
  private readonly matrix = new THREE.Matrix4();
  private readonly local = new THREE.Matrix4();
  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  /** Chainage of each car's centre. */
  private readonly chainage: number[] = [];

  constructor(assets: Assets, lineColor: string, track: Track) {
    active?.dispose();
    active = this;
    this.track = track;
    const n = track.cars;
    const coaches = loadCoaches(assets, lineColor);
    for (let i = 0; i < n; i++) {
      const cab = i === 0 || i === n - 1;
      const node = new THREE.Object3D();
      node.rotation.order = 'YXZ';
      this.cars.push({ node, cab, reversed: i === n - 1 && i > 0 });
    }
    this.group.add(this.cars[0].node);
    boards ??= { route: board(512, 80), pis: board(256, 56), destination: board(256, 48), ads: adStrip() };

    const instanced = (geometry: THREE.BufferGeometry, material: THREE.Material, count: number) => {
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      return mesh;
    };
    const panel: Record<string, THREE.Material> = {
      ad_panel: new THREE.MeshStandardMaterial({ map: boards.ads, emissive: 0xffffff, emissiveMap: boards.ads, emissiveIntensity: 0.3, roughness: 0.6 }),
      route_map: new THREE.MeshStandardMaterial({ map: boards.route.texture, emissive: 0xffffff, emissiveMap: boards.route.texture, emissiveIntensity: 0.45, roughness: 0.5 }),
      pis_display: new THREE.MeshBasicMaterial({ map: boards.pis.texture, toneMapped: false }),
    };
    const body = (kind: Body, count: number) => {
      const meshes = [instanced(kind.solid, uberMaterial(), count), instanced(kind.glass, this.glass, count)];
      for (const [name, geometry] of kind.panels) if (panel[name]) meshes.push(instanced(geometry, panel[name], count));
      return meshes;
    };
    this.cabParts = body(coaches.cab, Math.min(2, n));
    if (n > 2) this.midParts = body(coaches.mid, n - 2);
    this.wheels = instanced(coaches.wheels, uberMaterial(), n);
    for (const leaf of coaches.doors) this.doorMeshes.push([instanced(leaf.solid, uberMaterial(), n * 8), instanced(leaf.glass, this.glass, n * 8)]);

    if (track.overhead) {
      this.pantographCars = n > 3 ? [1, n - 2] : [Math.min(1, n - 1)];
      this.pantographs = instanced(coaches.pantograph, uberMaterial(), this.pantographCars.length);
      this.wire = this.pantographCars.map(() => WIRE_HEIGHT);
    }

    // One box per car casts the shadow instead of the detailed coach.
    const box = new THREE.BoxGeometry(2.84, 2.9, 21.4).translate(0, 2.3, 0);
    this.shadow = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), n);
    this.shadow.castShadow = true;
    this.shadow.frustumCulled = false;
    this.group.add(this.shadow);

    this.lamps(coaches);
    const front = this.cars[0].node;
    const destination = coaches.cab.panels.get('destination');
    if (destination) front.add(new THREE.Mesh(destination, new THREE.MeshBasicMaterial({ map: boards.destination.texture, toneMapped: false })));

    this.cabRoot = assets.cab.clone(true);
    this.rainTexture = canvasTexture(512, 280, () => {}, true, true);
    this.setupCab();
    front.add(this.cabRoot);
    this.cabRoot.visible = false;

    const passengerCar = this.passengerCar;
    this.rain.mesh.position.set(1.452, 2.5, 0);
    this.rain.mesh.rotation.y = Math.PI / 2;
    this.cars[passengerCar].node.add(this.rain.mesh);
    if (passengerCar > 0) this.group.add(this.cars[passengerCar].node);

    const people: Prop[] = [assets.props.person_a, assets.props.person_b, assets.props.person_sit_a, assets.props.person_sit_b];
    this.seatRiders(passengerCar);
    this.riders = people.map((parts, model) => {
      const count = this.slots.filter((s) => s.model === model).length;
      const mesh = instanced(parts[0].geometry, parts[0].material, Math.max(1, count));
      // Creates the colour attribute before the shader is first compiled.
      mesh.setColorAt(0, this.slots[0].colour);
      mesh.count = 0;
      return mesh;
    });
    this.inView = this.cars.map(() => true);

    this.headlight.position.set(0, 1.7, 10.9);
    this.headlight.target.position.set(0, 0.2, 60);
    front.add(this.headlight, this.headlight.target);
  }

  /** Index of the car the passenger view rides in. */
  private get passengerCar(): number {
    return Math.floor((this.track.cars - 1) / 2);
  }

  private lamps(coaches: Coaches): void {
    const [head, tail] = coaches.lampColours;
    const n = this.cars.length;
    for (const [i, lit] of [[0, head], [n - 1, tail]] as const) {
      for (const [geometry, source] of [[coaches.headlights, head], [coaches.taillights, tail]] as const) {
        const material = source.clone();
        const on = source === lit;
        material.emissiveIntensity = on ? 4 : 0;
        if (!on) material.color.multiplyScalar(0.25);
        if (on && source === head) this.headMaterials.push(material);
        const mesh = new THREE.Mesh(geometry, material);
        this.cars[i].node.add(mesh);
      }
    }
    if (n > 1) this.group.add(this.cars[n - 1].node);
  }

  private setupCab(): void {
    const nodes: Record<string, THREE.Object3D> = {};
    for (const node of [...this.cabRoot.children]) {
      nodes[node.name] = node;
      if (node.name === 'cab_shell' || node.name === 'lever' || node.name === 'wiper') {
        let solid = cabCache.get(node.name);
        if (!solid) cabCache.set(node.name, (solid = bake(node).solid!));
        const mesh = new THREE.Mesh(solid, uberMaterial());
        mesh.position.copy(node.position);
        mesh.quaternion.copy(node.quaternion);
        mesh.name = node.name;
        this.cabRoot.remove(node);
        this.cabRoot.add(mesh);
        nodes[node.name] = mesh;
      }
    }
    this.cabRoot.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      const name = (mesh.material as THREE.Material).name;
      if (['screen_speed', 'screen_tms', 'screen_cctv', 'dmi_station'].includes(name)) {
        const texture = canvasTexture(name === 'dmi_station' ? 512 : 256, name === 'dmi_station' ? 96 : 184, () => {}, true, true);
        this.screens[name] = texture;
        mesh.material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      } else if (name === 'windscreen_glass') {
        mesh.material = new THREE.MeshBasicMaterial({ map: this.rainTexture, transparent: true, depthWrite: false, side: THREE.DoubleSide });
        mesh.renderOrder = 5;
        this.windscreen = mesh;
      }
    });
    this.lever = nodes.lever;
    this.wiper = nodes.wiper;
    this.eb = nodes.btn_eb;
    this.ebHome = this.eb?.position.y ?? 0;
    for (const side of DOOR_SIDES) {
      nodes[`btn_door_${side}`]?.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const material = (mesh.material as THREE.MeshStandardMaterial).clone();
        mesh.material = material;
        this.doorButtons[side] = material;
      });
    }
  }

  /** Seats along the benches and standing spots in the aisle, filled in a fixed random order. */
  private seatRiders(passengerCar: number): void {
    const rnd = seeded(41);
    const near: Omit<Slot, 'colour'>[] = [];
    const rest: Omit<Slot, 'colour'>[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const place = (car: number, model: number, x: number, z: number, yaw: number) => {
      const scale = 0.93 + rnd() * 0.1;
      const matrix = new THREE.Matrix4().compose(new THREE.Vector3(x, FLOOR, z), new THREE.Quaternion().setFromAxisAngle(up, yaw), new THREE.Vector3(scale, scale, scale));
      const inView = car === passengerCar && Math.hypot(x - SEAT.x, z - SEAT.z) < 5 && x * SEAT.x < 0.2;
      (inView ? near : rest).push({ car, model, matrix });
    };
    this.cars.forEach((coach, car) => {
      // Door positions and benches as laid out in build_train.py (z runs the other way).
      const doors = (coach.cab ? CAB_DOORS : MID_DOORS).map((z) => -z);
      const start = coach.cab ? -8.2 : -10.8;
      const edges = [start + 0.2, ...doors.flatMap((d) => [d - 0.85, d + 0.85]), 10.6];
      for (let i = 0; i < edges.length; i += 2) {
        const length = edges[i + 1] - edges[i];
        if (length < 0.8) continue;
        const seats = Math.max(1, Math.floor(length / 0.52));
        for (let k = 0; k < seats; k++) {
          const z = -(edges[i] + (length / seats) * (k + 0.5));
          for (const side of [-1, 1]) {
            if (car === passengerCar && side > 0 && z > -0.8 && z < 1.9) continue;
            if (rnd() < 0.7) place(car, rnd() < 0.55 ? 2 : 3, side * 1.04, z, (-side * Math.PI) / 2);
          }
        }
      }
      for (let k = 0; k < 9; k++) {
        const x = (rnd() - 0.5) * 1.1;
        let z = (rnd() - 0.5) * 19;
        if (coach.cab) z = Math.min(z, 7.6);
        if (car === passengerCar && Math.hypot(x - SEAT.x, z - SEAT.z) < 2.2) continue;
        place(car, rnd() < 0.55 ? 0 : 1, x, z, rnd() * Math.PI * 2);
      }
    });
    const shuffle = <T>(list: T[]) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    };
    // A few fellow passengers near the passenger's seat even in an empty train.
    shuffle(near);
    const tint = seeded(5);
    for (const slot of [...near.slice(0, 5), ...shuffle([...near.slice(5), ...rest])]) this.slots.push({ ...slot, colour: new THREE.Color().setHSL(tint(), 0.55, 0.3 + tint() * 0.35) });
  }

  setCabView(on: boolean): void {
    this.cabView = on;
    this.cabRoot.visible = on;
  }

  /** Clears the glass when the camera is inside the passenger car. */
  setPassengerView(on: boolean): void {
    this.passengerView = on;
    this.glass.opacity = on ? 0.1 : 0.42;
    if (!on) this.rain.mesh.visible = false;
  }

  /** Frees this train's own GPU resources; coach models and boards are kept for the next run. */
  dispose(): void {
    this.group.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.shadow.geometry.dispose();
    this.rain.dispose();
    this.rainTexture.dispose();
    for (const texture of Object.values(this.screens)) texture.dispose();
  }

  /** Only cars in view are drawn; the camera calls this after it has moved. */
  cull(frustum: THREE.Frustum): void {
    let changed = false;
    this.cars.forEach((car, i) => {
      this.sphere.center.copy(car.node.position).y += 2.2;
      const seen = frustum.intersectsSphere(this.sphere);
      if (seen !== this.inView[i]) {
        this.inView[i] = seen;
        changed = true;
      }
    });
    if (changed) this.sync();
  }

  /** Position every car from its two bogies so the train follows curves and ramps. */
  place(track: Track, front: number, lateralG: number): void {
    const { a, b } = this;
    this.cars.forEach((car, i) => {
      const s = front - carOffset(i);
      this.chainage[i] = s;
      track.position(s + BOGIE, 0, 0, a);
      track.position(s - BOGIE, 0, 0, b);
      car.node.position.addVectors(a, b).multiplyScalar(0.5);
      a.sub(b).normalize();
      const yaw = Math.atan2(a.x, a.z);
      const roll = -lateralG * 0.012;
      if (car.reversed) car.node.rotation.set(Math.asin(a.y), yaw + Math.PI, -roll);
      else car.node.rotation.set(-Math.asin(a.y), yaw, roll);
      car.node.updateMatrixWorld();
    });
  }

  /** World position of the driver's eyes and the direction straight ahead. */
  driverEye(position: THREE.Vector3, forward: THREE.Vector3): void {
    const car = this.cars[0].node;
    position.set(0.32, 2.8, 9.45).applyMatrix4(car.matrixWorld);
    forward.set(0, 0, 1).applyQuaternion(car.quaternion);
  }

  /** World position of the passenger's eyes and their car's orientation. */
  passengerEye(position: THREE.Vector3, orientation: THREE.Quaternion): void {
    const car = this.cars[this.passengerCar].node;
    position.copy(SEAT).applyMatrix4(car.matrixWorld);
    orientation.copy(car.quaternion);
  }

  carPosition(index: number, out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.cars[index].node.position);
  }

  update(dt: number, state: CabState): void {
    this.doorState.side = state.doorSide;
    this.doorState.open = state.doorOpen;
    const load = state.passengers / capacityOf(this.cars.length);
    this.riderCount = Math.min(this.slots.length, Math.round(this.cars.length * (1.5 + load * 22)));
    this.glass.emissiveIntensity = this.passengerView ? 0 : state.night * 0.25;
    for (const h of this.headMaterials) h.emissiveIntensity = 2 + state.night * 5;
    this.headlight.intensity = state.night > 0.3 ? 85 * state.night : 0;
    this.pantographCars.forEach((car, i) => {
      const target = this.track.structure(this.chainage[car]) === 'tunnel' ? TUNNEL_WIRE_HEIGHT : WIRE_HEIGHT;
      this.wire[i] += (target - this.wire[i]) * Math.min(1, dt * 3);
    });

    if (this.lever) this.lever.rotation.x = state.emergency ? -0.62 : state.notch * 0.45;
    if (this.eb) this.eb.position.y = this.ebHome - (state.emergency ? 0.025 : 0);
    const blink = Math.floor(performance.now() / 400) % 2;
    for (const side of DOOR_SIDES) {
      const button = this.doorButtons[side];
      if (button) button.emissiveIntensity = state.doorSide === side && state.doorOpen > 0 ? 3 : state.requestSide === side ? blink * 3 : 0.3;
    }
    if (this.cabView) {
      this.updateWiper(dt, state);
      this.screenTimer -= dt;
      if (this.screenTimer <= 0) {
        this.screenTimer = 0.12;
        this.drawScreens(state);
      }
    }
    this.drawBoards(state);
    if (this.passengerView) this.rain.update(dt, state.rain);
    this.sync();
  }

  /** Write the instance matrices of the parts of every car in view. */
  private sync(): void {
    const { matrix, local } = this;
    const hideFront = this.cabView;
    let mid = 0;
    let cab = 0;
    let wheels = 0;
    const doorCounts = [0, 0];
    const gauge = this.track.gauge / MODEL_GAUGE;
    this.cars.forEach((car, i) => {
      // The front car is left out of the cab view, but still casts its shadow.
      this.shadow.setMatrixAt(i, car.node.matrixWorld);
      if (!this.inView[i] || (hideFront && i === 0)) return;
      const world = car.node.matrixWorld;
      const meshes = car.cab ? this.cabParts : this.midParts;
      const slot = car.cab ? cab++ : mid++;
      for (const mesh of meshes) mesh.setMatrixAt(slot, world);
      this.wheels.setMatrixAt(wheels++, matrix.multiplyMatrices(world, local.makeScale(gauge, 1, 1)));
      this.doors(i, doorCounts);
    });
    for (const mesh of this.cabParts) mesh.count = cab;
    for (const mesh of this.midParts) mesh.count = mid;
    this.wheels.count = wheels;
    this.doorMeshes.forEach((set, k) => set.forEach((mesh) => (mesh.count = doorCounts[k])));

    let pantographs = 0;
    this.pantographCars.forEach((car, k) => {
      if (!this.inView[car]) return;
      local.compose(this.a.set(0, PANTO_BASE, 0), identity, this.b.set(1, this.wire[k] - PANTO_BASE, 1));
      this.pantographs!.setMatrixAt(pantographs++, matrix.multiplyMatrices(this.cars[car].node.matrixWorld, local));
    });
    if (this.pantographs) this.pantographs.count = pantographs;

    const riders = this.riderTotals.fill(0);
    for (let k = 0; k < this.riderCount; k++) {
      const s = this.slots[k];
      if (!this.inView[s.car] || (hideFront && s.car === 0)) continue;
      const index = riders[s.model]++;
      this.riders[s.model].setMatrixAt(index, matrix.multiplyMatrices(this.cars[s.car].node.matrixWorld, s.matrix));
      this.riders[s.model].setColorAt(index, s.colour);
    }
    this.riders.forEach((mesh, m) => {
      mesh.count = riders[m];
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
    for (const mesh of this.group.children) {
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) (mesh as THREE.InstancedMesh).instanceMatrix.needsUpdate = true;
    }
  }

  private doors(i: number, counts: number[]): void {
    const car = this.cars[i];
    const doors = car.cab ? CAB_DOORS : MID_DOORS;
    const { matrix, local } = this;
    for (let k = 0; k < doors.length; k++) {
      for (let sideIndex = 0; sideIndex < 2; sideIndex++) {
        const platformSide = car.reversed ? DOOR_SIDES[1 - sideIndex] : DOOR_SIDES[sideIndex];
        const amount = this.doorState.side === platformSide ? this.doorState.open : 0;
        const out = Math.min(1, amount * 5) * 0.05 * (sideIndex === 0 ? 1 : -1);
        const slide = THREE.MathUtils.smoothstep(amount, 0.15, 1) * 0.68;
        for (let leaf = 0; leaf < 2; leaf++) {
          // Right-hand leaves are the left-hand ones turned round, front and rear swapped.
          const geometry = sideIndex === 0 ? leaf : 1 - leaf;
          local.makeTranslation(out, 0, doors[k] + (leaf === 0 ? slide : -slide));
          if (sideIndex === 1) local.multiply(halfTurn);
          matrix.multiplyMatrices(car.node.matrixWorld, local);
          const index = counts[geometry]++;
          for (const mesh of this.doorMeshes[geometry]) mesh.setMatrixAt(index, matrix);
        }
      }
    }
  }

  private updateWiper(dt: number, state: CabState): void {
    const g = (this.rainTexture.image as HTMLCanvasElement).getContext('2d')!;
    if (this.windscreen) this.windscreen.visible = state.rain > 0;
    const wiping = state.wipers && state.rain > 0;
    const previous = this.wiperAngle;
    if (wiping) {
      this.wiperPhase += dt * (state.rain > 0.8 ? 4.2 : 3);
      this.wiperAngle = WIPER_REST * Math.cos(this.wiperPhase);
    } else {
      this.wiperPhase = 0;
      this.wiperAngle += (WIPER_REST - this.wiperAngle) * Math.min(1, dt * 3);
    }
    if (this.wiper) this.wiper.rotation.set(0, 0, this.wiperAngle);
    if (state.rain <= 0) return;
    const count = Math.floor(state.rain * 220 * dt + Math.random());
    for (let i = 0; i < count; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 280;
      const r = 1 + Math.random() * 3.2;
      const drop = g.createRadialGradient(x - r / 3, y - r / 3, 0, x, y, r);
      drop.addColorStop(0, 'rgba(235,245,255,0.55)');
      drop.addColorStop(0.7, 'rgba(160,180,200,0.22)');
      drop.addColorStop(1, 'rgba(60,70,80,0.35)');
      g.fillStyle = drop;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    if (wiping) {
      // Clear the annulus the blade sweeps between the previous and current angle.
      const px = 245;
      const py = 265;
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.lineWidth = 14;
      g.strokeStyle = '#000';
      for (let k = 0; k <= 6; k++) {
        const angle = previous + ((this.wiperAngle - previous) * k) / 6;
        const dx = Math.sin(angle) * 221;
        const dy = -Math.cos(angle) * 221;
        g.beginPath();
        g.moveTo(px + dx * 0.4, py + dy * 0.4);
        g.lineTo(px + dx * 1.05, py + dy * 1.05);
        g.stroke();
      }
      g.restore();
    }
    this.rainTexture.needsUpdate = true;
  }

  private drawBoards(state: CabState): void {
    const { route, pis, destination } = boards!;
    const blink = Math.floor(performance.now() / 600) % 2 === 0;
    const phase = Math.floor(performance.now() / 3000);
    destination.show(`${state.destination}|${phase % 2}`, (g, w, h) => {
      const text = phase % 2 && state.destinationKn ? state.destinationKn : state.destination.toUpperCase();
      drawLed(g, w, h, text);
    });
    if (this.cabView) return;
    const next = this.track.stations.findIndex((s) => s.name === state.nextName);
    route.show(`${this.track.line.id}|${this.track.direction}|${next}|${blink}`, (g, w, h) =>
      drawRouteMap(g, w, h, this.track.stations.map((s) => s.name), state.lineColor, Math.max(0, next), blink),
    );
    const side = state.requestSide ?? (state.doorOpen > 0 ? state.doorSide : null);
    const messages = [`Next: ${state.nextName}`, state.nextKn ?? state.nextName, side ? `Doors open on the ${side === 'L' ? 'LEFT' : 'RIGHT'}` : `For ${state.destination}`];
    const message = messages[phase % messages.length];
    pis.show(message, (g, w, h) => drawLed(g, w, h, message));
  }

  private drawScreens(state: CabState): void {
    const paint = (name: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
      const texture = this.screens[name];
      if (!texture) return;
      const canvas = texture.image as HTMLCanvasElement;
      const g = canvas.getContext('2d')!;
      g.fillStyle = '#060b14';
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.textBaseline = 'alphabetic';
      draw(g, canvas.width, canvas.height);
      texture.needsUpdate = true;
    };
    const speed = Math.round(state.speed * 3.6);
    const allowed = Math.round(state.permitted * 3.6);
    const load = Math.round((state.passengers / capacityOf(this.cars.length)) * 100);
    paint('screen_speed', (g, w) => {
      const angle = (v: number) => Math.PI * 0.75 + (Math.min(v, 100) / 100) * Math.PI * 1.5;
      const arc = (from: number, to: number, color: string) => {
        g.strokeStyle = color;
        g.beginPath();
        g.arc(w / 2, 98, 76, from, to);
        g.stroke();
      };
      g.lineWidth = 12;
      arc(angle(0), angle(100), '#1d2a3f');
      arc(angle(0), angle(speed), state.atp ? '#ff3b30' : speed > allowed ? '#ffb020' : '#34d17a');
      arc(angle(allowed) - 0.03, angle(allowed) + 0.03, '#ffd60a');
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      g.font = '800 52px "Segoe UI", sans-serif';
      g.fillText(String(speed), w / 2, 112);
      g.font = '14px sans-serif';
      g.fillStyle = '#8aa0c0';
      g.fillText(`km/h · limit ${allowed}`, w / 2, 134);
      g.fillStyle = state.atp ? '#ff3b30' : '#34d17a';
      g.fillText(state.atp ? 'ATP BRAKE' : state.emergency ? 'EMERGENCY' : 'ATP ON', w / 2, 172);
    });
    paint('screen_tms', (g, w) => {
      g.fillStyle = state.lineColor;
      g.fillRect(0, 0, w, 26);
      g.fillStyle = '#000';
      g.font = '700 15px sans-serif';
      g.textAlign = 'left';
      g.fillText(state.lineName.replace(/\s*\(.*\)/, '').toUpperCase(), 8, 18, w - 66);
      g.textAlign = 'right';
      g.fillText(formatClock(state.clock), w - 8, 18);
      g.textAlign = 'left';
      g.fillStyle = '#8aa0c0';
      g.font = '12px sans-serif';
      g.fillText('NEXT', 8, 46);
      g.fillStyle = '#fff';
      g.font = '700 17px sans-serif';
      g.fillText(state.nextName, 8, 66, w - 16);
      if (state.nextKn) g.fillText(state.nextKn, 8, 88, w - 16);
      g.fillStyle = '#34d17a';
      g.font = '700 26px sans-serif';
      g.fillText(state.distance > 999 ? `${(state.distance / 1000).toFixed(2)} km` : `${Math.max(0, Math.round(state.distance))} m`, 8, 122);
      const doors = (label: string, x: number, open: boolean) => {
        g.fillStyle = open ? '#ff9f0a' : '#2b3a55';
        g.fillRect(x, 136, 70, 24);
        g.fillStyle = '#fff';
        g.font = '12px sans-serif';
        g.fillText(`${label} ${open ? 'OPEN' : 'SHUT'}`, x + 6, 152);
      };
      doors('L', 8, state.doorSide === 'L' && state.doorOpen > 0);
      doors('R', 86, state.doorSide === 'R' && state.doorOpen > 0);
      g.fillStyle = '#8aa0c0';
      g.fillText(`LOAD ${load}%`, 168, 152);
    });
    paint('screen_cctv', (g, w, h) => {
      for (let i = 0; i < 4; i++) {
        const x = (i % 2) * (w / 2);
        const y = Math.floor(i / 2) * (h / 2);
        g.fillStyle = '#1a222c';
        g.fillRect(x + 2, y + 2, w / 2 - 4, h / 2 - 4);
        g.fillStyle = '#39424f';
        g.beginPath();
        g.moveTo(x + 10, y + h / 2 - 6);
        g.lineTo(x + w / 4, y + 20);
        g.lineTo(x + w / 2 - 10, y + h / 2 - 6);
        g.fill();
        g.fillStyle = '#aeb8c4';
        const people = Math.round((load / 100) * 14) + i;
        for (let p = 0; p < people; p++) g.fillRect(x + 16 + ((p * 37) % (w / 2 - 36)), y + 48 + ((p * 17) % 26), 4, 9);
        g.font = '10px monospace';
        g.textAlign = 'left';
        g.fillText(`CAR ${i + 1}  ${formatClock(state.clock)}`, x + 6, y + 14);
      }
    });
    paint('dmi_station', (g, w, h) => {
      g.fillStyle = '#ff9d1c';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 44px "Noto Sans Kannada", "Nirmala UI", sans-serif';
      const alternate = Math.floor(state.clock / 3) % 2 && state.nextKn;
      g.fillText(`▶ ${alternate ? state.nextKn : state.nextName}`, w / 2, h / 2, w - 20);
    });
  }
}

const identity = new THREE.Quaternion();
const halfTurn = new THREE.Matrix4().makeRotationY(Math.PI);
