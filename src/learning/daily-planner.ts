// Daily planner (phase 11): the day's set from what the child has learned so far.
// Pool = attempted facts/skills only — never an untaught fact, and fewer items
// when the pool is under 15 (no top-up). Below the focus threshold a skill key
// never repeats within one day; on a focus day (Phase 4A) a focus skill may
// appear twice (a re-rolled skill is a new question). Due uses calendar days
// (daily-intervals.ts), not sessions: a box-1 fact seen yesterday is due today.
import type { ContentAccess } from './content-access';
import { FLUENCY_ORDER } from './curriculum-tables';
import { FOCUS_MIN_POOL, planFocusDay } from './daily-focus-slots';
import { dailyIntervalDays, dayNumber } from './daily-intervals';
import {
  bookGateOpen,
  isEnglishKey,
  isGrade1MathsKey,
  isPlayableEnglishKey,
  isTraceKey,
  keyAllowed,
} from './daily-key-access';
import { capLists, capPicked } from './daily-picked-cap';
import type { FactKey } from './fact-key';
import { isFocusSkillKey } from './focus-skills';
import type { FactStat } from './learning-types';
import { mulberry32, shuffle } from './seeded-rng';
import { interleaveFacts, spreadEvenly } from './session-planner';
import { isWorkbookOnlyKey } from './workbook-only-keys';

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

const statOf = (
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  key: FactKey,
): FactStat | undefined => stats[key];

/** Learned pool: every fact/skill with at least one attempt. */
const learnedPool = (stats: Readonly<Record<FactKey, FactStat | undefined>>): FactKey[] =>
  (Object.keys(stats) as FactKey[]).filter((k) => (statOf(stats, k)?.attempts ?? 0) > 0);

/** Due: box < 5 and enough calendar days since it was last seen. */
const isDue = (stat: FactStat, today: number): boolean =>
  stat.box < 5 && today - dayNumber(stat.lastSeenAt) >= dailyIntervalDays(stat.box);

const weakFirst = (a: FactStat, b: FactStat): number =>
  a.box - b.box || a.lastSeenAt - b.lastSeenAt;
const oldestFirst = (a: FactStat, b: FactStat): number => a.lastSeenAt - b.lastSeenAt;

/**
 * The day's picks in priority order (before interleaving). With at least
 * FOCUS_MIN_POOL focus skills in the pool (boost, Phase 4A) the day is 9 focus
 * places kept for focus skills that are due (weakest first, ≤ 2 per skill,
 * add/sub interleaved with length) + 4 due review + 2 mastered; a pool too
 * small to fill the day without the not-due focus skills keeps every focus
 * skill in its places. Below that the day is exactly today's set — 9 due/weak first
 * (lowest box, then oldest), 4 weakest not-due, 2 mastered checks. Spill follows
 * the same priority when a bucket is short, mirroring planSession; the pool is
 * never topped up with untaught facts. The focus branch takes no rng before the
 * decision, so a below-threshold pool plans byte-identically to before.
 */
export function pickDailyItems({
  stats,
  today,
  seed,
  islandUnlocked = false,
  lookUnlocked = false,
  access,
  grade1Maths = false,
}: PlanDailyInput): FactKey[] {
  const rng = mulberry32(seed);
  // English books (Phase 6 + two-modes Phase 4): a locked book contributes no
  // items at all — the island gate drops CEC keys, the Look gate drops Look
  // keys, each on its own flag. Filtered BEFORE the shuffle (R114): a locked
  // book with stats must plan the same deck as the same profile without them —
  // filtering after the shuffle consumed the rng differently and drifted
  // 158/2000 decks from main. Shuffled so the stable sorts below break ties
  // deterministically by seed.
  const pool = shuffle(
    rng,
    learnedPool(stats).filter(
      (k) =>
        !isWorkbookOnlyKey(k) &&
        keyAllowed(k, access, grade1Maths) &&
        bookGateOpen(k, islandUnlocked, lookUnlocked) &&
        isPlayableEnglishKey(k),
    ),
  );
  const due = pool
    .filter((k) => {
      const s = statOf(stats, k);
      return s !== undefined && isDue(s, today);
    })
    .sort((a, b) => weakFirst(statOf(stats, a) as FactStat, statOf(stats, b) as FactStat));
  const mastered = pool
    .filter((k) => (statOf(stats, k)?.box ?? 1) === 5)
    .sort((a, b) => oldestFirst(statOf(stats, a) as FactStat, statOf(stats, b) as FactStat));
  const notDue = pool
    .filter((k) => !due.includes(k) && !mastered.includes(k))
    .sort((a, b) => weakFirst(statOf(stats, a) as FactStat, statOf(stats, b) as FactStat));
  // Grade-1 maths past its share of the day: the keys that need it most stay, due ones first.
  capLists([due, notDue, mastered], isGrade1MathsKey, DAILY_GRADE1_MATHS_MAX);
  let picked: FactKey[];
  let spill: FactKey[];
  if (pool.filter(isFocusSkillKey).length >= FOCUS_MIN_POOL) {
    const dueToday = new Set(due);
    const wanted = pool.filter((k) => !isFocusSkillKey(k) || dueToday.has(k));
    // Too few skills to fill the day without them: then every focus skill keeps its places.
    const enough = pool.length >= DAILY_LENGTH;
    ({ picked, spill } = planFocusDay({
      pool: enough ? wanted : pool,
      due,
      notDue,
      mastered,
      stats,
      rng,
    }));
  } else {
    picked = [
      ...due.slice(0, DAILY_DUE_COUNT),
      ...notDue.slice(0, DAILY_WEAK_COUNT),
      ...mastered.slice(0, DAILY_MASTERED_COUNT),
    ];
    spill = [
      ...due.slice(DAILY_DUE_COUNT),
      ...notDue.slice(DAILY_WEAK_COUNT),
      ...mastered.slice(DAILY_MASTERED_COUNT),
    ];
  }
  for (const k of spill) {
    if (picked.length >= DAILY_LENGTH) break;
    if (!picked.includes(k)) picked.push(k);
  }
  // English cap (Phase 6): at most 3 English items per day; a child without math plays an
  // English-only day, which the cap would cut to 3 items. Trace cap (3A): at most 1 trace
  // item — the pad is a slow, hands-on round. The excess give their slots to the next spill
  // items outside the capped group, in priority order; with no spill left the day is shorter.
  capPicked(picked, spill, isEnglishKey, access?.math === false ? DAILY_LENGTH : DAILY_ENGLISH_MAX);
  capPicked(picked, spill, isTraceKey, DAILY_TRACE_MAX);
  return picked.slice(0, DAILY_LENGTH);
}

/**
 * The day's set: picks interleaved so no two neighbours share a group where avoidable. Grade-1
 * maths is spread over the whole set: a child used to English alone never meets a block of it.
 */
export function planDailySet(input: PlanDailyInput): FactKey[] {
  const picked = pickDailyItems(input);
  const maths = picked.filter(isGrade1MathsKey);
  const others = picked.filter((k) => !isGrade1MathsKey(k));
  return spreadEvenly(
    interleaveFacts(others, FLUENCY_ORDER),
    interleaveFacts(maths, FLUENCY_ORDER),
  );
}
