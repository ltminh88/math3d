// Daily planner (phase 11): the day's set from what the child has learned so far.
// Pool = attempted facts/skills only — never an untaught fact, and fewer items
// when the pool is under 10 (no top-up). Below the focus threshold a skill key
// never repeats within one day; on a focus day (Phase 4A) a focus skill may
// appear twice (a re-rolled skill is a new question). Due uses calendar days
// (daily-intervals.ts), not sessions: a box-1 fact seen yesterday is due today.
import { isEnglishSkillPlannable, kindsForSkill } from '../english/engine/item-planner';
import type { EnglishSkillId } from '../english/english-types';
import { LOOK_SKILL_IDS } from '../english/look-skill-ids';
import { FLUENCY_ORDER } from './curriculum-tables';
import { FOCUS_MIN_POOL, planFocusDay } from './daily-focus-slots';
import { dailyIntervalDays, dayNumber } from './daily-intervals';
import type { FactKey } from './fact-key';
import { parseKey } from './fact-key';
import { isFocusSkillKey } from './focus-skills';
import type { FactStat } from './learning-types';
import { mulberry32, shuffle } from './seeded-rng';
import { interleaveFacts } from './session-planner';
import { skillEntry } from './skill-catalog';

export const DAILY_UNLOCK_LEVEL = 'field';
export const DAILY_LENGTH = 10;
export const DAILY_DUE_COUNT = 6;
export const DAILY_WEAK_COUNT = 3;
export const DAILY_MASTERED_COUNT = 1;
/** English Island (Phase 6): at most 2 English items in one daily run. */
export const DAILY_ENGLISH_MAX = 2;
/** Letter tracing (3A): at most 1 trace item in one daily run. */
export const DAILY_TRACE_MAX = 1;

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
}

export interface LevelStarsView {
  readonly stars: number;
}

/** Daily practice opens once the child has cleared field stage 1. */
export function dailyUnlocked(
  levels: Readonly<Record<string, LevelStarsView | undefined>>,
): boolean {
  return (levels[DAILY_UNLOCK_LEVEL]?.stars ?? 0) >= 1;
}

const statOf = (
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  key: FactKey,
): FactStat | undefined => stats[key];

/** Learned pool: every fact/skill with at least one attempt. */
const learnedPool = (stats: Readonly<Record<FactKey, FactStat | undefined>>): FactKey[] =>
  (Object.keys(stats) as FactKey[]).filter((k) => (statOf(stats, k)?.attempts ?? 0) > 0);

/** True when the key is an English Island skill (family from the catalog, never the id). */
const isEnglishKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  return parsed?.op === 'skill' && skillEntry(parsed.id)?.family === 'english';
};

/** True when the key is a Look 1 skill (the Look book's id list). */
const isLookKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  return parsed?.op === 'skill' && (LOOK_SKILL_IDS as readonly string[]).includes(parsed.id);
};

/** True when the key's book gate is open: CEC keys need the island, Look keys need Look. */
const bookGateOpen = (key: FactKey, islandUnlocked: boolean, lookUnlocked: boolean): boolean => {
  if (isLookKey(key)) return lookUnlocked;
  if (isEnglishKey(key)) return islandUnlocked;
  return true;
};

/**
 * True when an English skill key can be played (R204): a skill whose kinds
 * are all new kinds no stage map schedules can hold no attempts in practice,
 * but a stale or hand-edited stat must not surface it in daily practice —
 * the daily item builder would hit the still-stub generator for its kind.
 */
const isPlayableEnglishKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  if (parsed?.op !== 'skill' || !isEnglishKey(key)) return true;
  return isEnglishSkillPlannable(parsed.id as EnglishSkillId);
};

/** True when the key is a trace skill (its only kind is trace-letter). */
const isTraceKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  return (
    parsed?.op === 'skill' && kindsForSkill(parsed.id as EnglishSkillId).includes('trace-letter')
  );
};

/** Due: box < 5 and enough calendar days since it was last seen. */
const isDue = (stat: FactStat, today: number): boolean =>
  stat.box < 5 && today - dayNumber(stat.lastSeenAt) >= dailyIntervalDays(stat.box);

const weakFirst = (a: FactStat, b: FactStat): number =>
  a.box - b.box || a.lastSeenAt - b.lastSeenAt;
const oldestFirst = (a: FactStat, b: FactStat): number => a.lastSeenAt - b.lastSeenAt;

/**
 * The day's picks in priority order (before interleaving). With at least
 * FOCUS_MIN_POOL focus skills in the pool (boost, Phase 4A) the day is 6 focus
 * (weakest first, ≤ 2 per skill, add/sub interleaved with length) + 3 due review
 * + 1 mastered; below that the day is exactly today's set — 6 due/weak first
 * (lowest box, then oldest), 3 weakest not-due, 1 mastered check. Spill follows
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
      (k) => bookGateOpen(k, islandUnlocked, lookUnlocked) && isPlayableEnglishKey(k),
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
  let picked: FactKey[];
  let spill: FactKey[];
  if (pool.filter(isFocusSkillKey).length >= FOCUS_MIN_POOL) {
    ({ picked, spill } = planFocusDay({ pool, due, notDue, mastered, stats, rng }));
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
  // English cap (Phase 6): at most 2 English items per day — the excess give
  // their slots to the next non-English spill items, in priority order; with
  // no spill left the day is simply shorter.
  const englishPicked = picked.filter(isEnglishKey);
  if (englishPicked.length > DAILY_ENGLISH_MAX) {
    const extra = englishPicked.slice(DAILY_ENGLISH_MAX);
    const replacements = spill.filter((k) => !picked.includes(k) && !isEnglishKey(k));
    for (const key of extra) {
      const at = picked.indexOf(key);
      const replacement = replacements.shift();
      if (replacement === undefined) picked.splice(at, 1);
      else picked[at] = replacement;
    }
  }
  // Trace cap (3A): at most 1 trace item per day — the pad is a slow,
  // hands-on round, so a second trace key gives its slot to the next
  // non-trace spill item, in priority order; with no spill left the day is
  // simply shorter. The English cap above already ran, so at most 2 English
  // items are in the day and at most 1 of them traces.
  const tracePicked = picked.filter(isTraceKey);
  if (tracePicked.length > DAILY_TRACE_MAX) {
    const extra = tracePicked.slice(DAILY_TRACE_MAX);
    const replacements = spill.filter((k) => !picked.includes(k) && !isTraceKey(k));
    for (const key of extra) {
      const at = picked.indexOf(key);
      const replacement = replacements.shift();
      if (replacement === undefined) picked.splice(at, 1);
      else picked[at] = replacement;
    }
  }
  return picked.slice(0, DAILY_LENGTH);
}

/** The day's set: picks interleaved so no two neighbours share a group where avoidable. */
export function planDailySet(input: PlanDailyInput): FactKey[] {
  return interleaveFacts(pickDailyItems(input), FLUENCY_ORDER);
}
