/** Camera views: driver's cab, passenger window, chase, trackside, platform and aerial. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import { platformHalf } from '../train/layout';
import type { TrainModel } from '../train/TrainModel';
import { viewState } from '../world/shared';

export type CameraMode = 'cab' | 'window' | 'chase' | 'trackside' | 'platform' | 'aerial';
export const CAMERA_MODES: CameraMode[] = ['cab', 'window', 'chase', 'trackside', 'platform', 'aerial'];

export interface CameraContext {
  track: Track;
  train: TrainModel;
  front: number;
  speed: number;
  nextStation: number;
}

/** Spacing of the rail joints felt through the floor. */
const JOINT = 18;

export class Cameras {
  mode: CameraMode = 'cab';
  yaw = 0;
  pitch = 0;
  private spot = -1;
  private spotSide = 1;
  private orbit = 0;
  private time = 0;
  /** Smoothed speed and acceleration, for the field of view and head movement. */
  private speed = 0;
  private lastSpeed = 0;
  private accel = 0;
  private joint = 0;
  private knock = 1;
  private underground = false;
  private readonly eye = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private readonly orientation = new THREE.Quaternion();
  private readonly offset = new THREE.Vector3();
  private readonly projection = new THREE.Matrix4();
  readonly focus = new THREE.Vector3();

  setMode(mode: CameraMode): void {
    this.mode = mode;
    this.yaw = 0;
    this.pitch = 0;
    this.spot = -1;
  }

  next(): CameraMode {
    let i = CAMERA_MODES.indexOf(this.mode);
    // There is no aerial view inside a tunnel.
    do i = (i + 1) % CAMERA_MODES.length;
    while (CAMERA_MODES[i] === 'aerial' && this.underground);
    this.setMode(CAMERA_MODES[i]);
    return this.mode;
  }

  /** Drag to look around (radians). */
  look(dx: number, dy: number): void {
    this.yaw = this.mode === 'cab' ? Math.max(-1.9, Math.min(1.9, this.yaw + dx)) : this.yaw + dx;
    this.pitch = Math.max(this.mode === 'window' ? -0.8 : -0.6, Math.min(0.9, this.pitch + dy));
  }

  /** Ride motion felt on board: track noise, sway and a knock at each rail joint. */
  private vibration(dt: number, front: number): { x: number; y: number; roll: number } {
    const k = Math.min(1, this.speed / 22);
    const t = this.time;
    const joint = Math.floor(front / JOINT);
    if (joint !== this.joint) {
      this.joint = joint;
      this.knock = 0;
    }
    this.knock += dt;
    // Two knocks, one for each bogie of the car.
    const bump = (age: number) => (age > 0 && age < 0.25 ? Math.sin(age * 70) * Math.exp(-age * 18) : 0);
    const knocks = (bump(this.knock) + 0.7 * bump(this.knock - 14 / Math.max(4, this.speed))) * Math.min(1, this.speed / 6);
    return {
      x: (Math.sin(t * 6.3) + 0.6 * Math.sin(t * 10.7 + 2)) * 0.0045 * k,
      y: (Math.sin(t * 24) * 0.5 + Math.sin(t * 37.3 + 1) * 0.3) * 0.0035 * k + knocks * 0.008,
      roll: (Math.sin(t * 3.1) * 0.6 + Math.sin(t * 5.3 + 0.7) * 0.4) * 0.0028 * k,
    };
  }

  update(dt: number, camera: THREE.PerspectiveCamera, c: CameraContext): void {
    this.time += dt;
    const { track, front } = c;
    const inside = this.mode === 'cab' || this.mode === 'window';
    viewState.indoors = inside;
    c.train.setPassengerView(this.mode === 'window');
    if (dt > 0) {
      const a = (c.speed - this.lastSpeed) / dt;
      this.accel += (Math.max(-1.5, Math.min(1.5, a)) - this.accel) * Math.min(1, dt * 3);
      this.lastSpeed = c.speed;
      this.speed += (c.speed - this.speed) * Math.min(1, dt * 1.5);
    }
    const rush = Math.min(1, this.speed / 22);
    const underground = track.structure(front - 20) === 'tunnel';
    this.underground = underground;
    const at = (s: number, lateral: number, height: number, out: THREE.Vector3) => track.position(s, lateral, height, out);
    let fov = 62 + rush * 3;
    camera.up.set(0, 1, 0);

    if (inside) {
      const ride = this.vibration(dt, front);
      const portrait = camera.aspect < 1.2;
      // Braking tips the head forward, pulling away pushes it back.
      const lean = this.accel * 0.012;
      if (this.mode === 'cab') {
        c.train.driverEye(this.eye, this.forward);
        const heading = Math.atan2(this.forward.x, this.forward.z) - this.yaw;
        const pitch = Math.asin(this.forward.y) - 0.165 - this.pitch + lean;
        this.offset.set(ride.x * Math.cos(heading), ride.y, -ride.x * Math.sin(heading));
        camera.position.copy(this.eye.add(this.offset));
        this.target.set(Math.sin(heading) * Math.cos(pitch), Math.sin(pitch), Math.cos(heading) * Math.cos(pitch)).add(this.eye);
        camera.lookAt(this.target);
        fov = (portrait ? 86 : 68) + rush * rush * 9;
        this.focus.copy(this.eye).addScaledVector(this.forward, 40);
      } else {
        c.train.passengerEye(this.eye, this.orientation);
        this.offset.set(ride.x, ride.y, lean * 0.6).applyQuaternion(this.orientation);
        camera.position.copy(this.eye.add(this.offset));
        // Look out of the window, a little ahead; positive x is the car's left.
        const angle = 1.02 - this.yaw;
        const pitch = -0.16 - this.pitch;
        this.forward.set(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch)).applyQuaternion(this.orientation);
        camera.up.applyQuaternion(this.orientation);
        camera.lookAt(this.target.copy(this.eye).add(this.forward));
        fov = (portrait ? 84 : 66) + rush * 8;
        this.focus.copy(this.eye).addScaledVector(this.forward, 30);
      }
      camera.rotateZ(ride.roll);
    } else {
      // Far from the station nothing there has been built yet, so follow the train instead.
      let mode = this.mode === 'platform' && track.stopPoint(c.nextStation) - front > 400 ? 'chase' : this.mode;
      if (mode === 'aerial' && underground) mode = 'chase';
      if (mode === 'chase') {
        at(front - 24, 0, 2.4, this.target);
        if (underground) at(front + 14, 1.3, 3.2, this.eye);
        else {
          const base = track.tangent(front);
          const heading = Math.atan2(base.x, base.z) + this.yaw + 0.55;
          const radius = 26;
          this.eye.set(this.target.x + Math.sin(heading) * radius, this.target.y + 6 + this.pitch * 20, this.target.z + Math.cos(heading) * radius);
        }
      } else if (mode === 'trackside') {
        if (this.spot < 0 || front - this.spot > 150 || this.spot - front > 220) {
          this.spot = front + 110;
          this.spotSide = -this.spotSide;
        }
        at(this.spot, underground ? this.spotSide * 1.7 : this.spotSide * 14, underground ? 2.6 : 3.2 + this.pitch * 12, this.eye);
        at(Math.min(front, this.spot + 20), 0, 2.2, this.target);
        fov = Math.max(26, Math.min(65, 2000 / Math.max(30, this.eye.distanceTo(this.target))));
      } else if (mode === 'platform') {
        const station = track.stations[c.nextStation];
        const stop = track.stopPoint(c.nextStation);
        const side = station.side === 'L' ? -1 : 1;
        // Near the front end of the platform, inside its end railing.
        at(Math.min(stop + 4, station.s + platformHalf(track.cars) - 1.2), side * 4.2, 2.9, this.eye);
        at(Math.min(front + 2, stop - 10), side * 0.6, 2.1, this.target);
        this.target.x += Math.sin(this.yaw) * 6;
        this.target.y += -this.pitch * 6;
      } else {
        this.orbit += dt * 0.05;
        at(front - track.trainLength / 2, 0, 0, this.target);
        const a = this.orbit + this.yaw;
        const radius = 120;
        this.eye.set(this.target.x + Math.sin(a) * radius, this.target.y + 60 + this.pitch * 60, this.target.z + Math.cos(a) * radius);
      }
      camera.position.copy(this.eye);
      camera.lookAt(this.target);
      this.focus.copy(this.target);
    }
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    this.publish(camera, c.train);
  }

  /** Shares the view so moving things outside it can be skipped. */
  private publish(camera: THREE.PerspectiveCamera, train: TrainModel): void {
    camera.updateMatrixWorld();
    viewState.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    train.cull(viewState.frustum);
  }
}
