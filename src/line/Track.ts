import type { LineData, StationData } from './types';

export const TRACK_GAP = 4.2;
export const ISLAND_GAP = 11.2;
export const MAX_SPEED_KMH = 80;
export const CAR_PITCH = 22;

export type Direction = 'forward' | 'reverse';
export type Structure = 'elevated' | 'grade' | 'tunnel';

export interface TrackStation extends StationData {
  index: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const smoothstep = (t: number) => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};

/**
 * One direction of a line as sampled polylines: the player's (left-hand running) track and
 * the opposite track on its right. Chainage s is measured in metres along the player's direction.
 */
export class Track {
  readonly step: number;
  readonly count: number;
  readonly length: number;
  readonly x: Float64Array;
  readonly z: Float64Array;
  readonly y: Float64Array;
  readonly ground: Float64Array;
  readonly ox: Float64Array;
  readonly oz: Float64Array;
  readonly stations: TrackStation[];
  readonly limits: Float64Array;
  readonly line: LineData;
  readonly direction: Direction;
  readonly cars: number;
  readonly trainLength: number;
  /** Track gauge in metres. */
  readonly gauge: number;
  /** 25 kV overhead wires rather than a third rail. */
  readonly overhead: boolean;
  readonly maxKmh: number;

  constructor(line: LineData, direction: Direction = 'forward') {
    this.line = line;
    this.direction = direction;
    this.cars = line.cars ?? 6;
    this.trainLength = this.cars * CAR_PITCH;
    this.gauge = (line.gauge ?? 1435) / 1000;
    this.overhead = line.power === 'overhead';
    this.maxKmh = line.maxKmh ?? MAX_SPEED_KMH;
    this.step = line.step;
    const n = line.x.length;
    this.count = n;
    this.length = (n - 1) * this.step;

    const ax = Float64Array.from(line.x, (v) => v / 10);
    const az = Float64Array.from(line.z, (v) => v / 10);
    const bx = new Float64Array(n);
    const bz = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(n - 1, i + 1);
      const dx = ax[i1] - ax[i0];
      const dz = az[i1] - az[i0];
      const len = Math.hypot(dx, dz) || 1;
      const gap = this.gapAtForward(i * this.step);
      bx[i] = ax[i] + (-dz / len) * gap;
      bz[i] = az[i] + (dx / len) * gap;
    }

    const flip = <T extends Float64Array>(a: T) => (direction === 'reverse' ? (a.slice().reverse() as T) : a);
    this.x = flip(direction === 'forward' ? ax : bx);
    this.z = flip(direction === 'forward' ? az : bz);
    this.ox = flip(direction === 'forward' ? bx : ax);
    this.oz = flip(direction === 'forward' ? bz : az);
    this.y = flip(Float64Array.from(line.rail, (v) => v / 100));
    this.ground = flip(Float64Array.from(line.ground, (v) => v / 100));

    const stations = line.stations.map((s) => ({ ...s, s: direction === 'forward' ? s.s : this.length - s.s }));
    if (direction === 'reverse') stations.reverse();
    this.stations = stations.map((s, index) => ({ ...s, index }));
    this.limits = this.buildLimits();
  }

  private gapAtForward(s: number): number {
    let gap = TRACK_GAP;
    for (const st of this.line.stations) {
      if (st.side !== 'R') continue;
      const d = Math.abs(s - st.s);
      if (d < 150) gap = Math.max(gap, TRACK_GAP + (ISLAND_GAP - TRACK_GAP) * smoothstep((150 - d) / 60));
    }
    return gap;
  }

  private sample(a: Float64Array, s: number): number {
    const f = Math.min(this.count - 1.000001, Math.max(0, s / this.step));
    const i = f | 0;
    return a[i] + (a[i + 1] - a[i]) * (f - i);
  }

  /** Position on the player's track, offset to the right by `lateral` and raised by `height` above rail. */
  position(s: number, lateral = 0, height = 0, out: Vec3 = { x: 0, y: 0, z: 0 }): Vec3 {
    out.x = this.sample(this.x, s);
    out.z = this.sample(this.z, s);
    out.y = this.sample(this.y, s) + height;
    if (s < 0 || s > this.length) {
      // Extrapolate along the end tangent so a train can sit partly beyond the data.
      const end = s < 0 ? 0 : this.length;
      const t = this.tangent(end);
      out.x += t.x * (s - end);
      out.z += t.z * (s - end);
    }
    if (lateral) {
      const t = this.tangent(s);
      out.x += -t.z * lateral;
      out.z += t.x * lateral;
    }
    return out;
  }

  opposite(s: number, height = 0, out: Vec3 = { x: 0, y: 0, z: 0 }): Vec3 {
    out.x = this.sample(this.ox, s);
    out.z = this.sample(this.oz, s);
    out.y = this.sample(this.y, s) + height;
    return out;
  }

  /** Unit heading in the ground plane. */
  tangent(s: number): { x: number; z: number } {
    const s0 = Math.max(0, Math.min(this.length - 6, s - 3));
    const dx = this.sample(this.x, s0 + 6) - this.sample(this.x, s0);
    const dz = this.sample(this.z, s0 + 6) - this.sample(this.z, s0);
    const len = Math.hypot(dx, dz) || 1;
    return { x: dx / len, z: dz / len };
  }

  /** Signed curvature (1/m), positive when turning right. */
  curvature(s: number, span = 20): number {
    const a = this.tangent(s - span);
    const b = this.tangent(s + span);
    const angle = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z);
    return angle / (2 * span);
  }

  rail(s: number): number {
    return this.sample(this.y, s);
  }

  groundAt(s: number): number {
    return this.sample(this.ground, s);
  }

  /** Rise per metre in the direction of travel. */
  gradient(s: number): number {
    return (this.sample(this.y, s + 8) - this.sample(this.y, s - 8)) / 16;
  }

  structure(s: number): Structure {
    const h = this.rail(s) - this.groundAt(s);
    return h > 4 ? 'elevated' : h < -5 ? 'tunnel' : 'grade';
  }

  private buildLimits(): Float64Array {
    const n = this.count;
    const k = new Float64Array(n);
    for (let i = 0; i < n; i++) k[i] = Math.abs(this.curvature(i * this.step, 24));
    const raw = new Float64Array(n);
    const trainSamples = Math.ceil(this.trainLength / this.step);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      let count = 0;
      for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++, count++) sum += k[j];
      const radius = count && sum > 0 ? count / sum : Infinity;
      // 3.9·√R km/h: standard gauge with 110 mm cant and 75 mm deficiency.
      let v = Math.min(this.maxKmh, Math.floor((3.9 * Math.sqrt(radius)) / 5) * 5);
      const s = i * this.step;
      if (s > this.length - 260 || s < 60) v = Math.min(v, 35);
      raw[i] = Math.max(25, v);
    }
    // The whole train must be clear of a restriction before speeding up again.
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let m = raw[i];
      for (let j = Math.max(0, i - trainSamples); j < i; j++) m = Math.min(m, raw[j]);
      out[i] = m;
    }
    return out;
  }

  /** Permanent speed limit in km/h for a train whose front is at s. */
  speedLimit(s: number): number {
    return this.limits[Math.max(0, Math.min(this.count - 1, Math.round(s / this.step)))];
  }

  /** The next lower limit within `lookahead` metres, if any. */
  nextRestriction(s: number, lookahead = 700): { distance: number; limit: number } | null {
    const now = this.speedLimit(s);
    for (let d = this.step; d <= lookahead; d += this.step) {
      const v = this.speedLimit(s + d);
      if (v < now) return { distance: d, limit: v };
    }
    return null;
  }

  /** Front-of-train chainage that centres the train on a platform. */
  stopPoint(index: number): number {
    return this.stations[index].s + this.trainLength / 2;
  }
}
