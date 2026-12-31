/** Camera views: driver's cab, chase, trackside, platform and aerial. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import type { TrainModel } from '../train/TrainModel';

export type CameraMode = 'cab' | 'chase' | 'trackside' | 'platform' | 'aerial';
export const CAMERA_MODES: CameraMode[] = ['cab', 'chase', 'trackside', 'platform', 'aerial'];

export interface CameraContext {
  track: Track;
  train: TrainModel;
  front: number;
  speed: number;
  nextStation: number;
}

export class Cameras {
  mode: CameraMode = 'cab';
  yaw = 0;
  pitch = 0;
  private spot = -1;
  private spotSide = 1;
  private orbit = 0;
  private time = 0;
  private readonly eye = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  readonly focus = new THREE.Vector3();

  setMode(mode: CameraMode): void {
    this.mode = mode;
    this.yaw = 0;
    this.pitch = 0;
    this.spot = -1;
  }

  next(): CameraMode {
    this.setMode(CAMERA_MODES[(CAMERA_MODES.indexOf(this.mode) + 1) % CAMERA_MODES.length]);
    return this.mode;
  }

  /** Drag to look around (radians). */
  look(dx: number, dy: number): void {
    this.yaw = this.mode === 'cab' ? Math.max(-1.9, Math.min(1.9, this.yaw + dx)) : this.yaw + dx;
    this.pitch = Math.max(-0.6, Math.min(0.9, this.pitch + dy));
  }

  update(dt: number, camera: THREE.PerspectiveCamera, c: CameraContext): void {
    this.time += dt;
    const { track, front } = c;
    const underground = track.structure(front - 20) === 'tunnel';
    const at = (s: number, lateral: number, height: number, out: THREE.Vector3) => out.copy(track.position(s, lateral, height) as THREE.Vector3);
    let fov = 62;

    if (this.mode === 'cab') {
      c.train.driverEye(this.eye, this.forward);
      const sway = Math.min(1, c.speed / 20);
      this.eye.y += Math.sin(this.time * 11.3) * 0.004 * sway + Math.sin(this.time * 27) * 0.002 * sway;
      this.eye.x += Math.sin(this.time * 7.1) * 0.003 * sway;
      camera.position.copy(this.eye);
      const heading = Math.atan2(this.forward.x, this.forward.z) - this.yaw;
      const pitch = Math.asin(this.forward.y) - 0.165 - this.pitch;
      this.target.set(Math.sin(heading) * Math.cos(pitch), Math.sin(pitch), Math.cos(heading) * Math.cos(pitch)).add(this.eye);
      camera.lookAt(this.target);
      fov = camera.aspect < 1.2 ? 88 : 70;
      this.focus.copy(this.eye).addScaledVector(this.forward, 40);
    } else {
      if (this.mode === 'chase') {
        at(front - 24, 0, 2.4, this.target);
        if (underground) at(front + 14, 1.3, 3.2, this.eye);
        else {
          const base = track.tangent(front);
          const heading = Math.atan2(base.x, base.z) + this.yaw + 0.55;
          const radius = 26;
          this.eye.set(
            this.target.x + Math.sin(heading) * radius,
            this.target.y + 6 + this.pitch * 20,
            this.target.z + Math.cos(heading) * radius,
          );
        }
      } else if (this.mode === 'trackside') {
        if (this.spot < 0 || front - this.spot > 150 || this.spot - front > 220) {
          this.spot = front + 110;
          this.spotSide = -this.spotSide;
        }
        at(this.spot, underground ? this.spotSide * 1.7 : this.spotSide * 14, underground ? 2.6 : 3.2 + this.pitch * 12, this.eye);
        at(Math.min(front, this.spot + 20), 0, 2.2, this.target);
        fov = Math.max(26, Math.min(65, 2000 / Math.max(30, this.eye.distanceTo(this.target))));
      } else if (this.mode === 'platform') {
        const station = track.stations[c.nextStation];
        const stop = track.stopPoint(c.nextStation);
        const side = station.side === 'L' ? -1 : 1;
        at(stop + 4, side * 3.6, 2.9, this.eye);
        at(Math.min(front + 2, stop - 8), side * 0.4, 2.1, this.target);
        this.target.x += Math.sin(this.yaw) * 6;
        this.target.y += -this.pitch * 6;
      } else {
        this.orbit += dt * 0.05;
        at(front - 66, 0, 0, this.target);
        const a = this.orbit + this.yaw;
        const radius = 120;
        this.eye.set(this.target.x + Math.sin(a) * radius, this.target.y + 60 + this.pitch * 60, this.target.z + Math.cos(a) * radius);
        if (underground) at(front + 12, 0, 3.6, this.eye);
      }
      camera.position.copy(this.eye);
      camera.lookAt(this.target);
      this.focus.copy(this.target);
    }
    if (Math.abs(camera.fov - fov) > 0.1) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }
}
