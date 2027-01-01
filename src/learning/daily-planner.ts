// Daily planner (phase 11): the day's set from what the child has learned so far.
// Pool = attempted facts/skills only — never an untaught fact, and fewer items
// when the pool is under 15 (no top-up). Below the focus threshold a skill key
// never repeats within one day; on a focus day (Phase 4A) a focus skill may
// appear twice (a re-rolled skill is a new question). Due uses calendar days
// (daily-intervals.ts), not sessions: a box-1 fact seen yesterday is due today.
import { FLUENCY_ORDER } from './curriculum-tables';
import { FOCUS_MIN_POOL, focusDayPool, planFocusDay } from './daily-focus-slots';
import { dailyIntervalDays, dayNumber } from './daily-intervals';
import {
  bookGateOpen,
  isEnglishKey,
  isGrade1MathsKey,
  isPlayableEnglishKey,
  isTraceKey,
  isViet3Key,
  isVietKey,
  keyAllowed,
} from './daily-key-access';
import { capLists, capPicked } from './daily-picked-cap';
import {
  DAILY_DUE_COUNT,
  DAILY_ENGLISH_MAX,
  DAILY_GRADE1_MATHS_MAX,
  DAILY_LENGTH,
  DAILY_MASTERED_COUNT,
  DAILY_TRACE_MAX,
  DAILY_VIET1_MAX,
  DAILY_VIET3_MAX,
  DAILY_WEAK_COUNT,
  type PlanDailyInput,
} from './daily-planner-types';
import type { FactKey } from './fact-key';
import { isFocusSkillKey } from './focus-skills';
import type { FactStat } from './learning-types';
import { mulberry32, shuffle } from './seeded-rng';
import { interleaveFacts, spreadEvenly } from './session-planner';
import { isWorkbookOnlyKey } from './workbook-only-keys';

export {
  DAILY_DUE_COUNT,
  DAILY_ENGLISH_MAX,
  DAILY_GRADE1_MATHS_MAX,
  DAILY_LENGTH,
  DAILY_MASTERED_COUNT,
  DAILY_TRACE_MAX,
  DAILY_UNLOCK_LEVEL,
  DAILY_VIET1_MAX,
  DAILY_VIET3_MAX,
  DAILY_WEAK_COUNT,
  dailySeed,
  dailyUnlocked,
  type LevelStarsView,
  type PlanDailyInput,
} from './daily-planner-types';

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
  viet1 = false,
  viet3 = false,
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
        keyAllowed(k, access, grade1Maths, viet1, viet3) &&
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
  // Grade-1 maths and Vietnamese past their share of the day: the keys that need it most
  // stay, due ones first. With both caps the rest of the fifteen is English, at least three.
  capLists([due, notDue, mastered], isGrade1MathsKey, DAILY_GRADE1_MATHS_MAX);
  capLists([due, notDue, mastered], isVietKey, DAILY_VIET1_MAX);
  capLists([due, notDue, mastered], isViet3Key, DAILY_VIET3_MAX);
  let picked: FactKey[];
  let spill: FactKey[];
  if (pool.filter(isFocusSkillKey).length >= FOCUS_MIN_POOL) {
    ({ picked, spill } = planFocusDay({
      pool: focusDayPool(pool, due, DAILY_LENGTH),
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
  // The English cap is the grade-3 child's: a grade-1 child (no big-map math, or playing
  // Vietnamese) lets English fill whatever maths and Vietnamese leave of the day.
  const englishMax = access?.math === false || viet1 ? DAILY_LENGTH : DAILY_ENGLISH_MAX;
  capPicked(picked, spill, isEnglishKey, englishMax);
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
  const set = spreadEvenly(
    interleaveFacts(others, FLUENCY_ORDER),
    interleaveFacts(maths, FLUENCY_ORDER),
  );
  // Two grade-3 Vietnamese questions never stand side by side while another order exists:
  // the later of a neighbouring pair moves to the first place it fits.
  for (let i = 1; i < set.length; i++) {
    if (!isViet3Key(set[i] as FactKey) || !isViet3Key(set[i - 1] as FactKey)) continue;
    const [moved] = set.splice(i, 1);
    const at = set.findIndex(
      (key, j) => !isViet3Key(key) && (j === 0 || !isViet3Key(set[j - 1] as FactKey)),
    );
    set.splice(at === -1 ? set.length : at, 0, moved as FactKey);
  }
  return set;
}
