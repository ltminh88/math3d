// The daily planner's numbers and the shape of its input (daily-planner.ts plans the set).
import type { ContentAccess } from './content-access';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';

export const DAILY_UNLOCK_LEVEL = 'field';
export const DAILY_LENGTH = 15;
export const DAILY_DUE_COUNT = 9;
export const DAILY_WEAK_COUNT = 4;
export const DAILY_MASTERED_COUNT = 2;
/** English Island (Phase 6): at most 3 English items in one daily run. */
export const DAILY_ENGLISH_MAX = 3;
/** Letter tracing (3A): at most 1 trace item in one daily run. */
export const DAILY_TRACE_MAX = 1;
/** Grade-1 maths: at most 7 items in one daily run, the rest stays English. */
export const DAILY_GRADE1_MATHS_MAX = 7;
/** Grade-1 Vietnamese: at most 5 items in one daily run; English fills what is left. */
export const DAILY_VIET1_MAX = 5;
/** Grade-3 Vietnamese: at most 4 items in one daily run; maths keeps at least eight. */
export const DAILY_VIET3_MAX = 4;

/** Deterministic seed for (today, profile): the same day replays the same set. */
export function dailySeed(today: number, profileId: string): number {
  let hash = 5381;
  for (let i = 0; i < profileId.length; i++) hash = ((hash * 33) ^ profileId.charCodeAt(i)) >>> 0;
  return (Math.imul(today, 2654435761) ^ hash) >>> 0;
}

export interface PlanDailyInput {
  stats: Readonly<Record<FactKey, FactStat | undefined>>;
  /** Local day number (daily-intervals.ts dayNumber) the set is planned for. */
  today: number;
  /** Seed: same (seed, today, stats) plans the same set, so a replay after an interruption */
  /** resumes the same items. The caller derives it from (today, profileId). */
  seed: number;
  /** English Island (Phase 6): the island gate is open (bridge done). Defaults to */
  /** locked — no English items unless the caller says the island is open. */
  islandUnlocked?: boolean;
  /** Look 1 (two-modes Phase 4): the Look gate is open (bridge done, same as */
  /** the island gate — Phase 3's Look gate also requires the bridge). Defaults */
  /** to locked: Look items stay out of daily practice until the Look gate opens, */
  /** even when the island is already open. */
  lookUnlocked?: boolean;
  /** What the child may open (content-access.ts); absent = everything. */
  access?: ContentAccess;
  /** The child plays grade-1 maths (grade1-maths-access.ts). Without it no such key is drawn,
   * whatever `access` says: the other child's stats may have come with a save code. */
  grade1Maths?: boolean;
  /** The child plays grade-1 Vietnamese (viet1-access.ts). Without it no such key is drawn,
   * whatever `access` says: the other child's stats may have come with a save code. */
  viet1?: boolean;
  /** The child plays grade-3 Vietnamese. Without it no such key is drawn, whatever
   * `access` says: the other child's stats may have come with a save code. */
  viet3?: boolean;
}

export interface LevelStarsView {
  readonly stars: number;
}

/** Daily practice opens once the child has cleared stage 1 of the unlock level (field). */
export function dailyUnlocked(
  levels: Readonly<Record<string, LevelStarsView | undefined>>,
  unlockLevel: string = DAILY_UNLOCK_LEVEL,
): boolean {
  return (levels[unlockLevel]?.stars ?? 0) >= 1;
}
