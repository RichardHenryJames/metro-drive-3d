import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Session } from '../src/game/session';
import { Track, type Direction } from '../src/line/Track';
import type { LineData } from '../src/line/types';

export const loadLine = (id: string): LineData => JSON.parse(readFileSync(new URL(`../public/data/${id}.json`, import.meta.url), 'utf8'));

function autoRun(id: string, direction: Direction, weather: 'clear' | 'storm' = 'clear') {
  const track = new Track(loadLine(id), direction);
  const session = new Session(track, { autopilot: true, weather });
  let atp = 0;
  for (let t = 0; t < 4 * 3600 && session.phase !== 'finished'; t += 0.1) {
    session.update(0.1);
    for (const e of session.events.splice(0)) if (e.type === 'atpBrake') atp++;
  }
  return { track, session, atp };
}

describe('autopilot drive on real line data', () => {
  for (const [id, direction] of [
    ['bengaluru/yellow', 'forward'],
    ['bengaluru/yellow', 'reverse'],
    ['bengaluru/purple', 'forward'],
    ['hyderabad/red', 'forward'],
    ['delhi/yellow', 'forward'],
    // Sharp curves beyond 320 m ahead: braking must start before they are that close.
    ['hyderabad/blue', 'reverse'],
    ['delhi/airport', 'reverse'],
  ] as const) {
    it(`serves every ${id} station (${direction}) accurately`, () => {
      const { track, session, atp } = autoRun(id, direction);
      expect(session.phase).toBe('finished');
      expect(session.results).toHaveLength(track.stations.length - 1);
      const worst = Math.max(...session.results.map((r) => Math.abs(r.stopError)));
      expect(worst).toBeLessThanOrEqual(1);
      expect(atp).toBe(0);
      expect(session.score).toBeGreaterThanOrEqual(85);
    });
  }

  it('still stops at every station on wet rails', () => {
    const { track, session } = autoRun('bengaluru/yellow', 'forward', 'storm');
    expect(session.results).toHaveLength(track.stations.length - 1);
    expect(Math.max(...session.results.map((r) => Math.abs(r.stopError)))).toBeLessThanOrEqual(3);
  });
});

describe('door and movement interlocks', () => {
  const start = () => new Session(new Track(loadLine('bengaluru/yellow'), 'forward'));
  const run = (s: Session, seconds: number) => {
    for (let t = 0; t < seconds; t += 0.1) s.update(0.1);
  };

  it('cannot move with the doors open', () => {
    const session = start();
    const s0 = session.train.s;
    session.setNotch(1);
    run(session, 10);
    expect(session.train.s).toBe(s0);
  });

  it('moves once the doors are closed, then keeps them locked', () => {
    const session = start();
    run(session, 3);
    session.closeDoors();
    run(session, 4);
    session.setNotch(1);
    run(session, 10);
    expect(session.train.v).toBeGreaterThan(5);
    session.openDoors('L');
    expect(session.doorOpen).toBe(0);
  });

  it('applies the ATP brake before overrunning a station', () => {
    const session = start();
    run(session, 3);
    session.closeDoors();
    run(session, 4);
    let atp = false;
    for (let t = 0; t < 200; t += 0.1) {
      session.setNotch(1);
      session.update(0.1);
      atp ||= session.events.splice(0).some((e) => e.type === 'atpBrake');
      if (atp) break;
    }
    expect(atp).toBe(true);
  });
});
