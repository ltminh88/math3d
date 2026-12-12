// The pure walk path: stops split by real path length for the run's own
// round count, a correct answer advances one leg, a wrong or revealed
// round advances nothing, and the end of the run always targets the flag.
import { describe, expect, it } from 'vitest';
import { ISLAND_WALK_PATH } from '../island/island-walk-path';
import {
  advanceWalk,
  finishWalk,
  initialWalkProgress,
  pathLength,
  pointAtFraction,
  stopFor,
} from './player-walk-path';

describe('player walk path', () => {
  it('starts at the bridge and ends beside the flag', () => {
    expect(pointAtFraction(ISLAND_WALK_PATH, 0)).toMatchObject({ x: -2, z: 5.5 });
    expect(pointAtFraction(ISLAND_WALK_PATH, 1)).toMatchObject({ x: -0.15, z: 0.15 });
    expect(pathLength(ISLAND_WALK_PATH)).toBeCloseTo(28.2, 0);
  });

  it('one round is one leg from the bridge to the flag', () => {
    expect(stopFor(ISLAND_WALK_PATH, 0, 1)).toMatchObject({ x: -2, z: 5.5 });
    expect(stopFor(ISLAND_WALK_PATH, 1, 1)).toMatchObject({ x: -0.15, z: 0.15 });
  });

  it('eight and ten rounds share the path, split by real length', () => {
    for (const n of [8, 10]) {
      const stops = Array.from({ length: n + 1 }, (_, k) => stopFor(ISLAND_WALK_PATH, k, n));
      expect(stops[0]).toMatchObject({ x: -2, z: 5.5 });
      expect(stops[n]).toMatchObject({ x: -0.15, z: 0.15 });
      // Every stop stays on the sand or the bridge, and no two stops coincide.
      for (const [i, s] of stops.entries()) {
        if (i > 0) expect(Math.hypot(s.x, s.z)).toBeLessThan(4.5);
        const prev = stops[i - 1];
        if (prev) expect(Math.hypot(s.x - prev.x, s.z - prev.z)).toBeGreaterThan(1.5);
      }
    }
    // Half of eight and half of ten are the same place: one path, no tables.
    expect(stopFor(ISLAND_WALK_PATH, 4, 8)).toEqual(stopFor(ISLAND_WALK_PATH, 5, 10));
  });

  it('heading follows the direction of travel', () => {
    // Leaving the bridge the child walks away from the viewer (toward -z).
    const start = pointAtFraction(ISLAND_WALK_PATH, 0.01);
    expect(Math.abs(Math.abs(start.heading) - Math.PI)).toBeLessThan(0.2);
  });

  it('a correct answer advances one leg; wrong and revealed rounds do not', () => {
    let progress = initialWalkProgress();
    progress = advanceWalk(progress, 'wrong', 8);
    expect(progress).toEqual({ correct: 0, target: 0 });
    progress = advanceWalk(progress, 'revealed', 8);
    expect(progress).toEqual({ correct: 0, target: 0 });
    progress = advanceWalk(progress, 'correct', 8);
    expect(progress).toEqual({ correct: 1, target: 1 / 8 });
    progress = advanceWalk(progress, 'wrong', 8);
    progress = advanceWalk(progress, 'correct', 8);
    expect(progress).toEqual({ correct: 2, target: 2 / 8 });
  });

  it('never targets past the flag, whatever the counts', () => {
    let progress = initialWalkProgress();
    for (let i = 0; i < 12; i += 1) progress = advanceWalk(progress, 'correct', 10);
    expect(progress.target).toBe(1);
    expect(stopFor(ISLAND_WALK_PATH, 99, 8)).toMatchObject({ x: -0.15, z: 0.15 });
    expect(pointAtFraction(ISLAND_WALK_PATH, -1)).toMatchObject({ x: -2, z: 5.5 });
  });

  it('a completed run walks the rest of the way to the flag', () => {
    let progress = initialWalkProgress();
    progress = advanceWalk(progress, 'correct', 8);
    progress = advanceWalk(progress, 'wrong', 8);
    expect(finishWalk(progress, true)).toEqual({ correct: 1, target: 1 });
    expect(finishWalk(initialWalkProgress(), true).target).toBe(1);
  });

  it('a run that did not complete earns no walk to the flag', () => {
    let progress = initialWalkProgress();
    progress = advanceWalk(progress, 'correct', 8);
    expect(finishWalk(progress, false)).toEqual({ correct: 1, target: 1 / 8 });
    expect(finishWalk(initialWalkProgress(), false)).toEqual({ correct: 0, target: 0 });
  });
});
