/** Scoring for each station stop and the final grade. */

export interface StationResult {
  station: string;
  /** Metres past (+) or short of (−) the stop marker. */
  stopError: number;
  /** Seconds behind (+) or ahead of (−) the timetable. */
  late: number;
  stop: number;
  time: number;
  comfort: number;
  safety: number;
  total: number;
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

export function stopScore(error: number): number {
  const e = Math.abs(error);
  if (e <= 0.5) return 100;
  if (e <= 1) return 85;
  if (e <= 2) return 65;
  if (e <= 3) return 45;
  return 20;
}

export function punctualityScore(late: number): number {
  if (late > 10) return clamp(100 - (late - 10) * 1.5);
  if (late < -30) return clamp(100 + (late + 30) * 0.8);
  return 100;
}

export function scoreStation(station: string, stopError: number, late: number, comfortPenalty: number, safetyPenalty: number): StationResult {
  const stop = stopScore(stopError);
  const time = punctualityScore(late);
  const comfort = clamp(100 - comfortPenalty);
  const safety = clamp(100 - safetyPenalty);
  const total = clamp(stop * 0.35 + time * 0.2 + comfort * 0.2 + safety * 0.25);
  return { station, stopError, late, stop, time, comfort, safety, total };
}

export function grade(score: number): 'S' | 'A' | 'B' | 'C' | 'D' {
  if (score >= 92) return 'S';
  if (score >= 80) return 'A';
  if (score >= 65) return 'B';
  if (score >= 50) return 'C';
  return 'D';
}
