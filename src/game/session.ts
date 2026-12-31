/** Game rules for one run: stops, doors, passengers, ATP supervision and scoring. */
import type { Track, TrackStation } from '../line/Track';
import { adhesionFor, capacityOf, newTrainState, stepTrain, type TrainState, type Weather } from '../physics/train';
import { autopilotNotch } from './autopilot';
import { scoreStation, type StationResult } from './scoring';

export type Phase = 'boarding' | 'closing' | 'ready' | 'running' | 'arrived' | 'finished';
export type Side = 'L' | 'R';
export type Announcement = 'welcome' | 'next' | 'arriving' | 'doorsClosing' | 'terminus';

export type GameEvent =
  | { type: 'announce'; key: Announcement; station: TrackStation }
  | { type: 'message'; text: string; tone: 'info' | 'good' | 'bad' }
  | { type: 'chime' }
  | { type: 'doors'; open: boolean }
  | { type: 'atpWarning' }
  | { type: 'atpBrake' }
  | { type: 'result'; result: StationResult }
  | { type: 'finished' };

export interface SessionOptions {
  startIndex?: number;
  endIndex?: number;
  weather?: Weather;
  /** Seconds since midnight. */
  startClock?: number;
  autopilot?: boolean;
  /** Stations where more people get on and off (interchanges). */
  isHub?: (name: string) => boolean;
}

const STEP = 1 / 60;

export const sideName = (side: Side) => (side === 'L' ? 'LEFT' : 'RIGHT');

export class Session {
  readonly track: Track;
  readonly weather: Weather;
  readonly train: TrainState;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly schedule: number[] = [];
  readonly events: GameEvent[] = [];
  results: StationResult[] = [];
  phase: Phase = 'boarding';
  target: number;
  notch = 0;
  emergency = false;
  reverser: 1 | -1 = 1;
  autopilot: boolean;
  doorSide: Side | null = null;
  /** 0 closed … 1 fully open. */
  doorOpen = 0;
  passengers = 180;
  clock: number;
  atp = false;
  boardingProgress = 1;

  private boardingTime = 0;
  private boardingStart = 0;
  private boardingEnd = 0;
  private dwellAfterBoarding = 0;
  private comfortPenalty = 0;
  private safetyPenalty = 0;
  private warned = false;
  private overrun = false;
  private announcedArrival = false;
  private arrivalClock = 0;
  private carry = 0;
  private previousS = 0;
  private readonly isHub: (name: string) => boolean;

  constructor(track: Track, options: SessionOptions = {}) {
    this.track = track;
    this.weather = options.weather ?? 'clear';
    this.autopilot = options.autopilot ?? false;
    this.isHub = options.isHub ?? (() => false);
    const last = track.stations.length - 1;
    this.startIndex = Math.max(0, Math.min(last - 1, options.startIndex ?? 0));
    this.endIndex = Math.max(this.startIndex + 1, Math.min(last, options.endIndex ?? last));
    this.target = this.startIndex;
    this.clock = options.startClock ?? 7 * 3600;
    this.train = newTrainState(track.stopPoint(this.startIndex));
    this.previousS = this.train.s;
    this.buildSchedule();
    this.doorSide = this.station.side;
    this.doorOpen = 1;
    this.arrivalClock = this.clock;
    this.startBoarding();
    this.events.push({ type: 'announce', key: 'welcome', station: this.station }, { type: 'doors', open: true });
  }

  get station(): TrackStation {
    return this.track.stations[this.target];
  }

  get terminus(): TrackStation {
    return this.track.stations[this.endIndex];
  }

  /** Metres from the front of the train to the stop marker of the target station. */
  get stopDistance(): number {
    return this.track.stopPoint(this.target) - this.train.s;
  }

  /** Speed the ATP currently allows (or will allow `ahead` metres further on), m/s. */
  permittedSpeed(ahead = 0): number {
    const { track, train } = this;
    const s = train.s + ahead;
    let v = track.speedLimit(s) / 3.6;
    // Look far enough ahead to brake smoothly from line speed.
    const reach = (track.maxKmh / 3.6) ** 2 / (2 * 0.55) + 40;
    for (let d = 20; d <= reach; d += 20) {
      const next = track.speedLimit(s + d) / 3.6;
      if (next < v) v = Math.min(v, Math.sqrt(next * next + 2 * 0.55 * d));
    }
    if (this.phase === 'running' || this.phase === 'arrived') {
      v = Math.min(v, Math.sqrt(2 * 0.95 * Math.max(0, this.stopDistance - ahead + 12)));
    }
    return v;
  }

  setNotch(n: number): void {
    this.notch = Math.max(-1, Math.min(1, n));
  }

  toggleEmergency(force?: boolean): void {
    const next = force ?? !this.emergency;
    if (next && !this.emergency && this.train.v > 2) this.comfortPenalty += 25;
    this.emergency = next;
    if (next) this.notch = Math.min(this.notch, 0);
  }

  setReverser(r: 1 | -1): void {
    if (this.train.v > 0.05) return this.say('Stop before changing direction', 'bad');
    if (r < 0 && (this.phase !== 'running' && this.phase !== 'arrived')) return;
    if (r < 0 && Math.abs(this.stopDistance) > 80) return this.say('Reverse is only for correcting a station stop', 'bad');
    this.reverser = r;
    this.say(r > 0 ? 'Forward' : 'Reverse (max 5 km/h)', 'info');
  }

  openDoors(side: Side): void {
    if (this.phase === 'finished' || this.doorOpen > 0) return;
    if (this.train.v > 0.05) return this.say('Doors stay locked while the train is moving', 'bad');
    const error = -this.stopDistance;
    if (this.phase !== 'arrived' || Math.abs(error) > 3) {
      return this.say(`Not at the stop marker (${error > 0 ? '+' : ''}${error.toFixed(1)} m)`, 'bad');
    }
    if (side !== this.station.side) {
      this.safetyPenalty += 20;
      return this.say(`Wrong side! The platform is on the ${sideName(this.station.side)}`, 'bad');
    }
    this.doorSide = side;
    this.phase = 'boarding';
    this.reverser = 1;
    this.events.push({ type: 'doors', open: true });
    const late = this.arrivalClock - this.schedule[this.target];
    const result = scoreStation(this.station.name, error, late, this.comfortPenalty, this.safetyPenalty);
    this.results.push(result);
    this.events.push({ type: 'result', result });
    this.startBoarding();
    if (this.target === this.endIndex) this.events.push({ type: 'announce', key: 'terminus', station: this.station });
  }

  closeDoors(): void {
    if (this.phase !== 'boarding' || this.doorOpen < 1) return;
    if (this.boardingProgress < 0.98) {
      this.safetyPenalty += Math.round((1 - this.boardingProgress) * 30);
      this.say('Closed early: some passengers were left behind', 'bad');
      this.boardingEnd = this.passengers;
      this.boardingProgress = 1;
    }
    this.phase = 'closing';
    this.events.push({ type: 'chime' }, { type: 'announce', key: 'doorsClosing', station: this.station }, { type: 'doors', open: false });
  }

  update(dt: number): void {
    if (this.phase === 'finished') return;
    this.carry += Math.min(dt, 0.25);
    while (this.carry >= STEP) {
      this.carry -= STEP;
      this.previousS = this.train.s;
      this.tick(STEP);
    }
  }

  /** Front position blended between physics steps, so motion is smooth at any refresh rate. */
  get renderS(): number {
    return this.previousS + (this.train.s - this.previousS) * (this.carry / STEP);
  }

  private tick(dt: number): void {
    this.clock += dt;
    if (this.autopilot) this.drive();
    this.updateDoors(dt);
    this.supervise();

    const train = this.train;
    const forward = this.reverser > 0;
    const curvature = this.track.curvature(train.s - this.track.trainLength / 2, 30);
    const moving = train.v;
    stepTrain(
      train,
      {
        notch: this.atp || this.overrun ? -1 : this.notch,
        emergency: this.emergency,
        reverser: this.reverser,
        tractionInhibit: this.doorOpen > 0 || this.phase === 'boarding' || this.phase === 'closing',
      },
      {
        gradient: this.averageGradient() * this.reverser,
        radius: curvature ? 1 / Math.abs(curvature) : Infinity,
        adhesion: adhesionFor(this.weather),
        passengers: this.passengers,
        cars: this.track.cars,
        maxSpeed: this.track.maxKmh / 3.6,
      },
      dt,
    );
    train.s = Math.max(20, Math.min(this.track.length + 30, train.s));

    if (train.v > 0.5) {
      const lateral = Math.abs(train.v * train.v * curvature);
      if (Math.abs(train.a) > 1.15) this.comfortPenalty += (Math.abs(train.a) - 1.15) * dt * 30;
      if (Math.abs(train.jerk) > 1.6 && !this.emergency) this.comfortPenalty += dt * 8;
      // Curve limits already allow about 1.2 m/s² of lateral acceleration, most of it taken up by cant.
      if (lateral > 1.3) this.comfortPenalty += (lateral - 1.3) * dt * 15;
    } else if (moving > 0 && train.v === 0 && train.stopDecel > 0.75) {
      this.comfortPenalty += (train.stopDecel - 0.75) * 30;
    }

    this.progress(forward);
  }

  private progress(forward: boolean): void {
    const train = this.train;
    const distance = this.stopDistance;
    if (this.phase === 'ready' && train.v > 0.3) {
      this.target = Math.min(this.endIndex, this.target + 1);
      this.phase = 'running';
      this.comfortPenalty = 0;
      this.safetyPenalty = 0;
      this.announcedArrival = false;
      this.events.push({ type: 'announce', key: 'next', station: this.station });
    } else if (this.phase === 'running') {
      if (!this.announcedArrival && distance < 380 && distance > 0) {
        this.announcedArrival = true;
        this.events.push({ type: 'announce', key: 'arriving', station: this.station });
      }
      if (train.v === 0 && Math.abs(distance) <= 25) {
        this.phase = 'arrived';
        this.arrivalClock = this.clock;
        const e = -distance;
        const where = Math.abs(e) <= 0.5 ? 'Perfect stop!' : `${Math.abs(e).toFixed(1)} m ${e > 0 ? 'past' : 'short of'} the marker`;
        const next = Math.abs(e) <= 3 ? `Open ${sideName(this.station.side)} doors` : e > 0 ? 'Creep back in reverse' : 'Creep forward';
        this.say(`${where} — ${next}`, Math.abs(e) <= 1 ? 'good' : 'info');
      } else if (distance < -30 && forward && train.v > 0.1 && !this.overrun) {
        this.overrun = true;
        this.safetyPenalty += 20;
        this.say('Station overrun! ATP braking. Stop, then reverse', 'bad');
        this.events.push({ type: 'atpBrake' });
      }
    } else if (this.phase === 'arrived' && train.v > 0.3) {
      this.phase = 'running';
    }
    if (this.overrun && train.v === 0) this.overrun = false;
  }

  private supervise(): void {
    const v = this.train.v;
    if (this.reverser < 0 || v < 1) {
      this.atp = false;
      return;
    }
    const allowed = this.permittedSpeed();
    if (!this.atp && v > allowed + 2.2) {
      this.atp = true;
      this.safetyPenalty += 25;
      this.say('Overspeed: ATP brake applied', 'bad');
      this.events.push({ type: 'atpBrake' });
    } else if (this.atp && v < allowed - 1.2) {
      this.atp = false;
    }
    if (!this.warned && v > allowed + 0.7) {
      this.warned = true;
      this.safetyPenalty += 4;
      this.events.push({ type: 'atpWarning' });
    } else if (v < allowed - 0.3) {
      this.warned = false;
    }
  }

  private drive(): void {
    const train = this.train;
    this.emergency = false;
    if (this.phase === 'boarding') {
      this.notch = -0.5;
      if (this.boardingProgress >= 1 && this.dwellAfterBoarding > 2) this.closeDoors();
    } else if (this.phase === 'ready') {
      this.notch = 0.6;
    } else if (this.phase === 'running' || this.phase === 'arrived') {
      const distance = this.stopDistance;
      if (this.phase === 'arrived' && train.v === 0 && Math.abs(distance) <= 2.5) return this.openDoors(this.station.side);
      if (train.v === 0 && distance < -2.5) this.reverser = -1;
      else if (train.v === 0 && distance > 0) this.reverser = 1;
      if (this.reverser < 0) {
        const back = -distance;
        this.notch = back > 1.2 && train.v < 1.2 ? 0.25 : -0.45;
      } else {
        // Look two seconds ahead so braking starts before the limit curve is crossed.
        const allowed = Math.max(Math.min(this.permittedSpeed(), this.permittedSpeed(train.v * 2)), distance > 1 ? 1.4 : 0);
        this.notch = autopilotNotch(train.v, distance, allowed, this.averageGradient());
      }
    }
  }

  /** Gradient averaged over the whole train. */
  private averageGradient(): number {
    const { track, train } = this;
    return (track.rail(train.s) - track.rail(train.s - track.trainLength)) / track.trainLength;
  }

  private startBoarding(): void {
    const hub = this.isHub(this.station.name);
    const hour = (this.clock / 3600) % 24;
    const peak = (hour >= 7.5 && hour < 11) || (hour >= 17 && hour < 21) ? 1.7 : hour >= 22 || hour < 6 ? 0.35 : 1;
    const seed = Math.sin((this.target + 1) * 91.7 + Math.floor(hour)) * 43758.5;
    const random = 0.6 + (seed - Math.floor(seed)) * 0.8;
    const terminal = this.target === this.endIndex && this.target !== this.startIndex;
    const alight = terminal ? this.passengers : Math.round(this.passengers * (hub ? 0.32 : 0.12) * random);
    const size = this.track.cars / 6;
    const waiting = terminal ? 0 : Math.round(110 * size * peak * random * (hub ? 2.6 : 1));
    const board = Math.min(waiting, capacityOf(this.track.cars) - (this.passengers - alight));
    this.boardingStart = this.passengers;
    this.boardingEnd = this.passengers - alight + board;
    this.boardingTime = Math.min(30, 5 + (alight + board) / 30);
    this.boardingProgress = 0;
    this.dwellAfterBoarding = 0;
  }

  private updateDoors(dt: number): void {
    if (this.phase === 'boarding') {
      if (this.doorOpen < 1) {
        this.doorOpen = Math.min(1, this.doorOpen + dt / 2);
        return;
      }
      if (this.boardingProgress < 1) {
        this.boardingProgress = Math.min(1, this.boardingProgress + dt / this.boardingTime);
        this.passengers = Math.round(this.boardingStart + (this.boardingEnd - this.boardingStart) * this.boardingProgress);
        if (this.boardingProgress === 1) {
          this.say(this.target === this.endIndex ? 'All passengers off. Close the doors to finish' : 'Boarding complete — close the doors', 'info');
        }
      } else {
        this.dwellAfterBoarding += dt;
      }
    } else if (this.phase === 'closing') {
      this.doorOpen = Math.max(0, this.doorOpen - dt / 2.6);
      if (this.doorOpen === 0) {
        this.doorSide = null;
        if (this.target === this.endIndex && this.target !== this.startIndex) {
          this.phase = 'finished';
          this.events.push({ type: 'finished' });
        } else {
          this.phase = 'ready';
          this.say('Doors locked. Signal is green — depart when ready', 'good');
        }
      }
    }
  }

  private buildSchedule(): void {
    const { track } = this;
    // Timetables assume cruising at 85 % of the line speed.
    const cruise = (track.maxKmh * 0.85) / 3.6;
    let t = this.clock;
    this.schedule[this.startIndex] = t;
    for (let i = this.startIndex + 1; i <= this.endIndex; i++) {
      let run = 0;
      for (let s = track.stopPoint(i - 1); s < track.stopPoint(i); s += 10) run += 10 / Math.min(track.speedLimit(s) / 3.6, cruise);
      // Dwell plus the time lost accelerating and braking; long runs fill up, so boarding takes longer.
      t += 20 + cruise / 1.4 + cruise / 1.1 + Math.min(8, Math.max(0, i - this.startIndex - 10)) + run;
      this.schedule[i] = t;
    }
  }

  /** Final score: the average of every station stop. */
  get score(): number {
    if (!this.results.length) return 0;
    return Math.round(this.results.reduce((a, r) => a + r.total, 0) / this.results.length);
  }

  private say(text: string, tone: 'info' | 'good' | 'bad'): void {
    this.events.push({ type: 'message', text, tone });
  }
}
