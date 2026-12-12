// The pure walk a level player makes while a run is played: a polyline in
// level coordinates, stops split by real path length for the run's own
// round count (the correct answer k of n stands at k/n of the path, so
// every run length shares one table), and the progress reducer — a correct
// answer advances one leg, a wrong or revealed round advances nothing, and
// the end of the run always targets the end of the path. No three, no DOM:
// the level hands its own path in, so another book reuses the whole walk.

/** Waypoints as [x, z] in level coordinates, start first, goal last. */
export type WalkPath = readonly (readonly [number, number])[];

export interface WalkPoint {
  readonly x: number;
  readonly z: number;
  /** Facing along the path here, as a three.js `rotation.y`. */
  readonly heading: number;
}

export interface WalkProgress {
  /** Correct answers so far this run. */
  readonly correct: number;
  /** Where the walk is headed, as a fraction of the path (0..1). */
  readonly target: number;
}

export type WalkOutcome = 'correct' | 'wrong' | 'revealed';

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

// Segment lengths are cached per path: the walk asks for a point every
// frame while it moves, and the path never changes under it.
const segmentCache = new WeakMap<WalkPath, readonly number[]>();

function segments(path: WalkPath): readonly number[] {
  let lengths = segmentCache.get(path);
  if (!lengths) {
    lengths = path.slice(1).map((point, i) => {
      const from = path[i] as readonly [number, number];
      return Math.hypot(point[0] - from[0], point[1] - from[1]);
    });
    segmentCache.set(path, lengths);
  }
  return lengths;
}

/** Total length of the polyline, in level units. */
export function pathLength(path: WalkPath): number {
  return segments(path).reduce((sum, length) => sum + length, 0);
}

/** The point `fraction` of the way along the path, by real length. */
export function pointAtFraction(path: WalkPath, fraction: number): WalkPoint {
  const lengths = segments(path);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let left = clamp01(fraction) * total;
  if (fraction >= 1) left = total + 1; // land exactly on the goal, float dust aside
  for (let i = 0; i < lengths.length; i += 1) {
    const length = lengths[i] as number;
    const from = path[i] as readonly [number, number];
    const to = path[i + 1] as readonly [number, number];
    if (left <= length || i === lengths.length - 1) {
      const t = length === 0 ? 0 : clamp01(left / length);
      return {
        x: t === 1 ? to[0] : from[0] + (to[0] - from[0]) * t,
        z: t === 1 ? to[1] : from[1] + (to[1] - from[1]) * t,
        heading: Math.atan2(to[0] - from[0], to[1] - from[1]),
      };
    }
    left -= length;
  }
  const end = path[path.length - 1] as readonly [number, number];
  return { x: end[0], z: end[1], heading: 0 };
}

/** Where the correct answer `k` of a `n`-round run stands (k = 0: the start). */
export function stopFor(path: WalkPath, k: number, n: number): WalkPoint {
  return pointAtFraction(path, n > 0 ? k / n : 1);
}

export function initialWalkProgress(): WalkProgress {
  return { correct: 0, target: 0 };
}

/** One round's outcome: only a correct answer earns a leg. */
export function advanceWalk(
  progress: WalkProgress,
  outcome: WalkOutcome,
  rounds: number,
): WalkProgress {
  if (outcome !== 'correct') return progress;
  const correct = progress.correct + 1;
  return { correct, target: rounds > 0 ? clamp01(correct / rounds) : 1 };
}

/**
 * The run is over. A completed run walks the rest of the way to the goal,
 * however few legs were earned; a run that did not complete (left early,
 * or failed to start) earns no walk to the goal at all.
 */
export function finishWalk(progress: WalkProgress, completed: boolean): WalkProgress {
  return completed ? { ...progress, target: 1 } : progress;
}
