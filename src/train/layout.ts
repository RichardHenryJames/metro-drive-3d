/** Where the cars and doors of a metro train are, relative to its front. */
import { CAR_PITCH } from '../line/Track';

/** Door centres of the coach models, metres ahead of the car centre. */
export const CAB_DOORS = [6.6, 1.9, -2.8, -7.75];
export const MID_DOORS = [7.75, 2.6, -2.6, -7.75];

/** Distance of a car's centre behind the front of the train. */
export const carOffset = (car: number) => CAR_PITCH / 2 + car * CAR_PITCH;

/** Station platforms are built from 15 m modules long enough for the whole train. */
export const PLATFORM_MODULE = 15;
export const platformModules = (cars: number) => Math.ceil((cars * CAR_PITCH + 2) / PLATFORM_MODULE);
export const platformHalf = (cars: number) => (platformModules(cars) * PLATFORM_MODULE) / 2;

/** Contact wire height above rail on 25 kV lines, in the open and in tunnels. */
export const WIRE_HEIGHT = 5.3;
export const TUNNEL_WIRE_HEIGHT = 4.55;

/** Door centres of car `car` of an n-car train, metres behind the front of the train. */
export function doorOffsets(car: number, cars: number): number[] {
  const doors = car === 0 || car === cars - 1 ? CAB_DOORS : MID_DOORS;
  // The trailing cab car is turned round.
  const sign = car === cars - 1 ? -1 : 1;
  return doors.map((d) => carOffset(car) - d * sign);
}
