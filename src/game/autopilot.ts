/**
 * Automatic train operation: returns a controller notch that follows the speed limit and
 * stops at the marker. Used for the autopilot option, the menu demo and tests.
 */
export function autopilotNotch(v: number, distance: number, permitted: number, gradient: number): number {
  const comp = gradient * 9;
  if (distance < -0.6) return -0.6;
  if (distance < 0.25 || (v < 0.05 && distance < 0.45)) return -0.7;
  // Deceleration needed to stop on the marker, allowing for brake response time.
  const required = (v * v) / (2 * Math.max(0.3, distance - 0.55 * v));
  if (required > 0.55 || (distance < 8 && v > 0.8)) {
    const ease = v < 1.2 ? 0.8 : 1;
    return -Math.min(1, Math.max(0.12, (required * ease) / 1.1 - comp));
  }
  const cruise = Math.min(permitted - 0.7, Math.sqrt(1.1 * Math.max(0, distance - 2)) + 0.6);
  const error = cruise - v;
  if (error > 0.4) return Math.min(1, error * 0.45 + 0.12 + comp);
  if (error < -0.6) return Math.max(-0.8, error * 0.3 + comp);
  return Math.max(-0.2, Math.min(0.25, comp + error * 0.2 + 0.05));
}
