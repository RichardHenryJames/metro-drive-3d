/** The six-car train: placement on the track, doors, lights, passengers and the live cab. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import type { Assets, Prop } from '../world/assets';
import { placement } from '../world/structures';
import { canvasTexture, seeded } from '../world/textures';

export const CARS = 6;
export const CAR_PITCH = 22;
const BOGIE = 7.25;
const FLOOR = 1.13;
/** Wiper angle from vertical when parked (almost flat along the sill). */
const WIPER_REST = -1.5;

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

interface Door {
  node: THREE.Object3D;
  side: 'L' | 'R';
  dir: 1 | -1;
  home: THREE.Vector3;
}

interface Car {
  group: THREE.Group;
  body: THREE.Object3D;
  doors: Door[];
  reversed: boolean;
}

export const formatClock = (seconds: number) => {
  const s = Math.floor(seconds) % 86400;
  return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`;
};

export class TrainModel {
  readonly group = new THREE.Group();
  readonly headlight = new THREE.SpotLight(0xfff0d0, 0, 140, 0.32, 0.5, 1.4);
  private readonly cars: Car[] = [];
  private readonly cabRoot: THREE.Object3D;
  private readonly riders: THREE.InstancedMesh[][];
  private readonly riderLocal: { car: number; matrix: THREE.Matrix4; model: number }[] = [];
  private readonly screens: Record<string, THREE.CanvasTexture> = {};
  private readonly destination: THREE.CanvasTexture;
  private readonly glass: THREE.MeshStandardMaterial[] = [];
  private readonly headMaterials: THREE.MeshStandardMaterial[] = [];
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
  private riderCount = -1;
  private cabView = false;

  constructor(assets: Assets, lineColor: string) {
    const shared = new Map<string, THREE.MeshStandardMaterial>();
    const personalise = (root: THREE.Object3D, role: 'front' | 'middle' | 'rear') => {
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const material = mesh.material as THREE.MeshStandardMaterial;
        if (material.name === 'livery' || material.name === 'window_glass') {
          let m = shared.get(material.name);
          if (!m) {
            m = material.clone();
            if (material.name === 'livery') m.color.set(lineColor);
            else {
              m.emissive.set(0xffdca8);
              this.glass.push(m);
            }
            shared.set(material.name, m);
          }
          mesh.material = m;
        } else if (material.name === 'headlight' || material.name === 'taillight') {
          const m = material.clone();
          const lit = (role === 'front' && material.name === 'headlight') || (role === 'rear' && material.name === 'taillight');
          m.emissiveIntensity = lit ? 4 : 0;
          if (!lit) m.color.multiplyScalar(0.25);
          if (role === 'front' && material.name === 'headlight') this.headMaterials.push(m);
          mesh.material = m;
        }
      });
    };

    for (let i = 0; i < CARS; i++) {
      const isCab = i === 0 || i === CARS - 1;
      const model = (isCab ? assets.trainCab : assets.trainMid).clone(true);
      personalise(model, i === 0 ? 'front' : i === CARS - 1 ? 'rear' : 'middle');
      const doors: Door[] = [];
      for (const node of model.children) {
        const match = /^door_([LR])_\d_([ab])/.exec(node.name);
        if (match) doors.push({ node, side: match[1] as 'L' | 'R', dir: match[2] === 'a' ? 1 : -1, home: node.position.clone() });
      }
      const group = new THREE.Group();
      group.add(model);
      this.group.add(group);
      this.cars.push({ group, body: model, doors, reversed: i === CARS - 1 });
    }

    this.destination = canvasTexture(256, 48, () => {}, true, true);
    this.cars[0].group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && (mesh.material as THREE.Material).name === 'destination') {
        mesh.material = new THREE.MeshBasicMaterial({ map: this.destination, toneMapped: false });
      }
    });

    this.cabRoot = assets.cab.clone(true);
    this.rainTexture = canvasTexture(512, 280, () => {}, true, true);
    this.setupCab();
    this.cars[0].group.add(this.cabRoot);
    this.cabRoot.visible = false;

    const people: Prop[] = [assets.props.person_a, assets.props.person_b];
    this.riders = people.map((parts) =>
      parts.map((part) => {
        const mesh = new THREE.InstancedMesh(part.geometry, part.tint ? part.material.clone() : part.material, CARS * 24);
        mesh.count = 0;
        mesh.frustumCulled = false;
        this.group.add(mesh);
        return mesh;
      }),
    );
    this.seatRiders();

    this.headlight.position.set(0, 1.7, 10.9);
    this.headlight.target.position.set(0, 0.2, 60);
    this.cars[0].group.add(this.headlight, this.headlight.target);
  }

  private setupCab(): void {
    const nodes: Record<string, THREE.Object3D> = {};
    this.cabRoot.traverse((o) => {
      nodes[o.name] = o;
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
    for (const side of ['L', 'R'] as const) {
      nodes[`btn_door_${side}`]?.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const material = (mesh.material as THREE.MeshStandardMaterial).clone();
        mesh.material = material;
        this.doorButtons[side] = material;
      });
    }
  }

  private seatRiders(): void {
    const rnd = seeded(41);
    for (let slot = 0; slot < CARS * 24; slot++) {
      const car = slot % CARS;
      const seated = rnd() < 0.55;
      const side = rnd() < 0.5 ? -1 : 1;
      const x = seated ? side * 1.02 : (rnd() - 0.5) * 1.3;
      let z = (rnd() - 0.5) * 18;
      if (car === 0 || car === CARS - 1) z = Math.min(z, 6.8);
      const yaw = seated ? (side < 0 ? Math.PI / 2 : -Math.PI / 2) : rnd() * Math.PI * 2;
      const scale = 0.94 + rnd() * 0.1;
      this.riderLocal.push({ car, model: rnd() < 0.55 ? 0 : 1, matrix: placement(x, seated ? FLOOR - 0.38 : FLOOR, z, yaw, scale, scale, scale) });
    }
  }

  private setRiderCount(n: number): void {
    if (n === this.riderCount) return;
    this.riderCount = n;
    const rnd = seeded(5);
    const color = new THREE.Color();
    const counts = [0, 0];
    for (let k = 0; k < n; k++) {
      const r = this.riderLocal[k];
      const index = counts[r.model]++;
      for (const mesh of this.riders[r.model]) {
        if ((mesh.material as THREE.Material).name === 'tint') mesh.setColorAt(index, color.setHSL(rnd(), 0.55, 0.3 + rnd() * 0.35));
      }
    }
    this.riders.forEach((set, m) => {
      for (const mesh of set) {
        mesh.count = counts[m];
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    });
  }

  setCabView(on: boolean): void {
    this.cabView = on;
    this.cabRoot.visible = on;
    this.cars[0].body.visible = !on;
  }

  /** Position every car from its two bogies so the train follows curves and ramps. */
  place(track: Track, front: number, lateralG: number): void {
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    this.cars.forEach((car, i) => {
      const s = front - 11 - i * CAR_PITCH;
      a.copy(track.position(s + BOGIE) as THREE.Vector3);
      b.copy(track.position(s - BOGIE) as THREE.Vector3);
      const f = a.clone().sub(b).normalize();
      car.group.position.addVectors(a, b).multiplyScalar(0.5);
      const yaw = Math.atan2(f.x, f.z);
      const roll = -lateralG * 0.012;
      if (car.reversed) car.group.rotation.set(Math.asin(f.y), yaw + Math.PI, -roll, 'YXZ');
      else car.group.rotation.set(-Math.asin(f.y), yaw, roll, 'YXZ');
      car.group.updateMatrixWorld();
    });
    const counts = [0, 0];
    const world = new THREE.Matrix4();
    for (let k = 0; k < this.riderCount; k++) {
      const r = this.riderLocal[k];
      world.multiplyMatrices(this.cars[r.car].group.matrixWorld, r.matrix);
      const index = counts[r.model]++;
      for (const mesh of this.riders[r.model]) mesh.setMatrixAt(index, world);
    }
    for (const set of this.riders) for (const mesh of set) mesh.instanceMatrix.needsUpdate = true;
  }

  /** World position of the driver's eyes and the direction straight ahead. */
  driverEye(position: THREE.Vector3, forward: THREE.Vector3): void {
    const car = this.cars[0].group;
    position.set(0.32, 2.8, 9.45).applyMatrix4(car.matrixWorld);
    forward.set(0, 0, 1).applyQuaternion(car.quaternion);
  }

  carPosition(index: number, out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.cars[index].group.position);
  }

  update(dt: number, state: CabState): void {
    for (const car of this.cars) {
      for (const door of car.doors) {
        const side = car.reversed ? (door.side === 'L' ? 'R' : 'L') : door.side;
        const amount = state.doorSide === side ? state.doorOpen : 0;
        const plug = Math.min(1, amount * 5) * 0.05 * (door.side === 'L' ? 1 : -1);
        const slide = THREE.MathUtils.smoothstep(amount, 0.15, 1) * 0.68 * door.dir;
        door.node.position.set(door.home.x + plug, door.home.y, door.home.z + slide);
      }
    }
    this.setRiderCount(Math.min(this.riderLocal.length, Math.round(6 + (state.passengers / 2000) * 138)));
    for (const g of this.glass) g.emissiveIntensity = state.night * 0.36;
    for (const h of this.headMaterials) h.emissiveIntensity = 2 + state.night * 5;
    this.headlight.intensity = state.night > 0.3 ? 900 * state.night : 0;

    if (this.lever) this.lever.rotation.x = state.emergency ? -0.62 : state.notch * 0.45;
    if (this.eb) this.eb.position.y = this.ebHome - (state.emergency ? 0.025 : 0);
    const blink = Math.floor(performance.now() / 400) % 2;
    for (const side of ['L', 'R'] as const) {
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
    this.drawDestination(state);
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

  private drawDestination(state: CabState): void {
    const texture = this.destination;
    const key = `${state.destination}|${Math.floor(performance.now() / 3000) % 2}`;
    if (texture.userData.key === key) return;
    texture.userData.key = key;
    const g = (texture.image as HTMLCanvasElement).getContext('2d')!;
    g.fillStyle = '#050505';
    g.fillRect(0, 0, 256, 48);
    g.fillStyle = '#ff9d1c';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const text = key.endsWith('1') && state.destinationKn ? state.destinationKn : state.destination.toUpperCase();
    g.font = '700 26px "Noto Sans Kannada", "Nirmala UI", sans-serif';
    g.fillText(text, 128, 25, 246);
    texture.needsUpdate = true;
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
      g.fillText(state.lineName.toUpperCase(), 8, 18);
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
      g.fillText(`LOAD ${Math.round((state.passengers / 2000) * 100)}%`, 168, 152);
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
        const people = Math.round((state.passengers / 2000) * 14) + i;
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
