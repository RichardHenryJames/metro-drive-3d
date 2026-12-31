/** Longitudinal dynamics of a metro train of 3–9 cars (four motored axles per motor car). */

export const G = 9.81;

export const SPEC = {
  /** Per car: empty mass, crush-comfortable capacity and traction power. */
  carTare: 38_000,
  carCapacity: 333,
  carPower: 533_000,
  passengerMass: 65,
  maxAccel: 1.0,
  maxServiceBrake: 1.1,
  emergencyBrake: 1.35,
  maxSpeed: 80 / 3.6,
  reverseSpeed: 5 / 3.6,
  rotatingMass: 1.08,
  tractionLag: 0.3,
  brakeLag: 0.45,
  tractionJerk: 0.8,
  brakeJerk: 0.9,
  emergencyJerk: 2.5,
  motoredShare: 0.67,
};

export const capacityOf = (cars: number) => cars * SPEC.carCapacity;

export const ADHESION = { dry: 0.3, rain: 0.13, storm: 0.1 } as const;
export type Weather = 'clear' | 'rain' | 'storm';
export const adhesionFor = (w: Weather) => (w === 'clear' ? ADHESION.dry : w === 'rain' ? ADHESION.rain : ADHESION.storm);

export interface TrainState {
  /** Front-of-train chainage, m. */
  s: number;
  /** Speed, m/s (always positive; direction comes from the reverser). */
  v: number;
  /** Acceleration along travel, m/s². */
  a: number;
  jerk: number;
  /** Tractive (+) or braking (−) effort at the wheels, N. */
  effort: number;
  slipping: boolean;
  /** Deceleration at the moment of the last stop (for comfort). */
  stopDecel: number;
  energyKwh: number;
  regenKwh: number;
}

export interface DriveInput {
  /** −1 full service brake … 0 coast … +1 full power. */
  notch: number;
  emergency: boolean;
  reverser: 1 | -1;
  tractionInhibit: boolean;
}

export interface TrackForces {
  /** Rise per metre in the facing direction. */
  gradient: number;
  /** Curve radius, m (Infinity on straight). */
  radius: number;
  adhesion: number;
  passengers: number;
  cars?: number;
  /** Line speed limit of the rolling stock, m/s. */
  maxSpeed?: number;
}

export const newTrainState = (s = 0): TrainState => ({
  s, v: 0, a: 0, jerk: 0, effort: 0, slipping: false, stopDecel: 0, energyKwh: 0, regenKwh: 0,
});

export const trainMass = (passengers: number, cars = 6) => cars * SPEC.carTare + passengers * SPEC.passengerMass;

/** Running resistance (Davis) plus curve resistance, N. */
export function resistance(v: number, mass: number, radius: number, cars = 6): number {
  const davis = mass * G * 0.0015 + (110 * v + 6.5 * v * v) * (0.4 + cars * 0.1);
  const curve = radius < 2000 ? (mass * G * 0.65) / Math.max(radius, 90) : 0;
  return davis + curve;
}

/** Maximum effort the traction system can deliver at speed v. */
export function tractionLimit(v: number, mass: number, cars = 6): number {
  const loaded = Math.min(mass, trainMass(capacityOf(cars), cars));
  const constForce = loaded * SPEC.maxAccel;
  const power = (cars * SPEC.carPower) / Math.max(v, 0.5);
  // Above ~60 km/h the motors weaken further (field weakening).
  const weak = v > 16.7 ? power * (16.7 / v) : power;
  return Math.min(constForce, weak);
}

export function stepTrain(t: TrainState, input: DriveInput, env: TrackForces, dt: number): TrainState {
  const cars = env.cars ?? 6;
  const maxSpeed = env.maxSpeed ?? SPEC.maxSpeed;
  const mass = trainMass(env.passengers, cars);
  const notch = Math.max(-1, Math.min(1, input.notch));
  const braking = input.emergency || notch < 0;
  let demand = 0;
  if (input.emergency) demand = -mass * SPEC.emergencyBrake;
  else if (notch < 0) demand = mass * SPEC.maxServiceBrake * notch;
  else if (!input.tractionInhibit) {
    const cap = input.reverser < 0 && t.v > SPEC.reverseSpeed ? 0 : 1;
    demand = tractionLimit(t.v, mass, cars) * notch * cap * (t.v >= maxSpeed ? 0 : 1);
  }

  const jerk = input.emergency ? SPEC.emergencyJerk : braking ? SPEC.brakeJerk : SPEC.tractionJerk;
  const lag = braking ? SPEC.brakeLag : SPEC.tractionLag;
  const wanted = t.effort + (demand - t.effort) * (1 - Math.exp(-dt / lag));
  const maxStep = mass * jerk * dt;
  t.effort += Math.max(-maxStep, Math.min(maxStep, wanted - t.effort));
  if (input.tractionInhibit && t.effort > 0) t.effort = 0;

  // Wheel slip / slide: effort beyond adhesion is cut back by the protection system.
  const grip = env.adhesion * G * mass;
  const limit = t.effort > 0 ? grip * SPEC.motoredShare : grip;
  t.slipping = Math.abs(t.effort) > limit && (t.v > 0.1 || t.effort > 0);
  const effective = t.slipping ? Math.sign(t.effort) * limit * 0.85 : t.effort;

  const gradeForce = mass * G * env.gradient;
  const inertia = mass * SPEC.rotatingMass;
  let a: number;
  if (t.v <= 0.001) {
    // At standstill the holding brake keeps the train still unless traction overcomes the slope.
    const net = effective - gradeForce;
    const drag = resistance(0, mass, env.radius, cars);
    a = effective > 0 && net > drag ? (net - drag) / inertia : 0;
  } else {
    a = (effective - resistance(t.v, mass, env.radius, cars) - gradeForce) / inertia;
  }

  const prevV = t.v;
  let v = t.v + a * dt;
  if (v <= 0 || (v < 0.02 && a <= 0)) {
    if (prevV > 0 && a < 0) t.stopDecel = -a;
    v = 0;
    if (a < 0) a = 0;
  }
  t.jerk = (a - t.a) / dt;
  t.a = a;
  t.v = v;
  t.s += ((prevV + v) / 2) * dt * input.reverser;

  if (effective > 0) t.energyKwh += (effective * v * dt) / 0.85 / 3.6e6;
  else if (effective < 0 && v > 1.5 && !input.emergency) t.regenKwh += (-effective * v * dt * 0.65) / 3.6e6;
  return t;
}
