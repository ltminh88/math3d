// Shared shapes and fixed numbers for the perfect-player lesson walkthrough:
// the run cap, the deterministic seed base, and the result rows both walks
// return. The simulation itself lives in lesson-walkthrough.ts.

import type { FactKey } from './fact-key';
import type { KnttLessonKind } from './kntt-lesson-index';
import type { FactStat } from './learning-types';

/** Perfect play needs at most this many runs per lesson (measured with 6-item runs:
 * B4 needed 17 — 36 keys at 6 items per run; 10-item runs need fewer; the mix
 * lessons need far fewer because their keys are shared with earlier lessons). */
export const MAX_WALKTHROUGH_RUNS = 20;
/** Fixed seed base: the whole walk is deterministic. */
export const WALKTHROUGH_SEED = 20261124;

export interface LessonWalkResult {
  n: number;
  topic: number;
  kind: KnttLessonKind;
  /** Keys the lesson practises (skills + table facts). */
  skillCount: number;
  /** Plannable keys at the start (0 = the lesson cannot be practised yet). */
  plannable: number;
  /** Perfect-play runs needed to reach 3 stars. */
  runs: number;
  itemsPlayed: number;
  firstRunItems: number;
  stars: number;
  status: 'done' | 'unplayable' | 'stuck' | 'blocked';
  /** Human-readable note, e.g. why a lesson needed 0 runs. */
  note: string;
  failures: string[];
}

export interface ChainWalkResult {
  /** One row per lesson, in B1→B81 order. */
  lessons: LessonWalkResult[];
  /** The order `nextLesson` ("Học tiếp") actually pointed at. */
  visitOrder: number[];
  chainFailures: string[];
  nextAfterChain: number | undefined;
  /** The lesson the chain stopped at, if it stopped early. */
  blockedAt: number | undefined;
}

export type Stats = Record<FactKey, FactStat | undefined>;
