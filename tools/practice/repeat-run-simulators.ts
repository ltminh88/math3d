// Run simulators (anti-repeat Phase 1): replay the game's own dealers with
// seeded rngs and count exact repeats per run. The sims call the pure
// planners, never the UI: `lessonSeed` is copied here (one FNV hash) because
// importing `lesson-practice.ts` drags the DOM in; daily uses `planDailySet`
// directly; level rounds mirror `planReasoningRound` with `force: true`.

import { dailyIntervalDays } from '../../src/learning/daily-intervals';
import { dailySeed, planDailySet } from '../../src/learning/daily-planner';
import {
  type FactKey,
  isSkillKey,
  parseFactKey,
  parseKey,
  skillKey,
} from '../../src/learning/fact-key';
import type { FactStat } from '../../src/learning/learning-types';
import { planLessonRun, plannableKeys } from '../../src/learning/lesson-planner';
import { RECENT_ITEMS_KEPT, rememberSeen } from '../../src/learning/recent-items';
import { mulberry32, type Rng } from '../../src/learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../src/learning/skill-tiers';
import { chooseReasoningSkill } from '../../src/levels/shared/reasoning-round-slot';
import { drawFreshItem } from '../../src/practice/fresh-item-draw';
import { itemFingerprint } from '../../src/practice/item-fingerprint';
import { itemForSkill } from '../../src/practice/item-for-skill';
import {
  orientTableFact,
  pickTableForm,
  tableFormFingerprint,
} from '../../src/quiz/table-question-forms';
import type { ReasoningItem } from '../../src/reasoning/reasoning-types';
import { itemSignature } from './pool-counting';
import {
  advanceAttempts,
  advanceAttemptsCorrect,
  type RunRecord,
  recordRuns,
  syntheticStats,
} from './repeat-metrics';

/** The game's run-draw rng: the run seed xored with the golden-ratio constant
 * (`practice-run.ts`), so planning and drawing never share a stream. */
const DRAW_XOR = 0x9e3779b9;
/** Synthetic profile id for every sim. */
export const SIM_PROFILE = 'repeat-meter';

/** `lessonSeed` from `src/ui/lesson-practice.ts`, copied: importing that file
 * drags the DOM in. FNV-1a over `profile:lesson:N:attempts:T`. */
export function lessonSeedFor(lessonN: number, profileId: string, totalAttempts: number): number {
  let h = 0x811c9dc5;
  const s = `${profileId}:lesson:${lessonN}:attempts:${totalAttempts}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Draws one item for a skill (Phase 3 passes the fresh draw here). */
export type DrawItem = (skillId: string, tier: SkillTier, rng: Rng) => ReasoningItem;
const defaultDraw: DrawItem = (skillId, tier, rng) => itemForSkill(skillId, rng, tier);

/**
 * Fresh-draw state for one simulation (anti-repeat Phase 3): `seen` per skill
 * (persisted across runs, capped at RECENT_ITEMS_KEPT, like the recorder)
 * plus the current run's shown fingerprints. Mirrors the runtime wiring:
 * practice-run.ts keeps one flat shown set per run and passes
 * `seen + shown` to drawFreshItem. Call `endRun` between runs.
 */
export interface FreshDrawState {
  draw: DrawItem;
  endRun(): void;
}

export function createFreshDraw(): FreshDrawState {
  const seenBySkill = new Map<string, number[]>();
  const shown: { skillId: string; fp: number }[] = [];
  return {
    draw: (skillId, tier, rng) => {
      const item = drawFreshItem(skillId, rng, tier, [
        ...(seenBySkill.get(skillId) ?? []),
        ...shown.map((s) => s.fp),
      ]);
      shown.push({ skillId, fp: itemFingerprint(item) });
      return item;
    },
    endRun: () => {
      for (const { skillId, fp } of shown) {
        const cur = seenBySkill.get(skillId) ?? [];
        seenBySkill.set(skillId, [...cur.filter((x) => x !== fp), fp].slice(-RECENT_ITEMS_KEPT));
      }
      shown.length = 0;
    },
  };
}

/** Picks the draw for a sim: fresh state when `opts.freshDraw` is set. */
function drawFor(opts: { draw?: DrawItem; freshDraw?: boolean }): {
  draw: DrawItem;
  endRun(): void;
} {
  if (opts.freshDraw) return createFreshDraw();
  return { draw: opts.draw ?? defaultDraw, endRun: () => {} };
}

/** A skill key draws an item through the hook; a table fact shows in several
 * forms (R188), so its signature is `key|form` — and the form's fingerprint
 * goes into the fact's `seen`, exactly like the recorder does at runtime. */
function signatureOfKey(
  key: FactKey,
  stats: Record<FactKey, FactStat>,
  rng: Rng,
  draw: DrawItem,
): string {
  if (isSkillKey(key)) {
    const parsed = parseKey(key);
    const id = parsed?.op === 'skill' ? parsed.id : '';
    return itemSignature(draw(id, skillTierOf(stats[key]), rng));
  }
  const parsed = parseFactKey(key);
  if (parsed?.op !== 'mul' && parsed?.op !== 'div') return key;
  const op = parsed.op;
  const count = op === 'mul' ? orientTableFact(key, 0, rng)[1] : 0;
  const st = stats[key];
  const form = pickTableForm(op, st?.box ?? 1, count, key, st?.seen, rng);
  if (st) stats[key] = rememberSeen(st, tableFormFingerprint(key, form));
  return `${key}|${form}`;
}

function cloneStats(
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
): Record<FactKey, FactStat> {
  const out: Record<FactKey, FactStat> = {};
  for (const [k, v] of Object.entries(stats)) if (v) out[k as FactKey] = { ...v };
  return out;
}

/**
 * Replays one lesson `runs` times. Stats advance by the run's attempts, so the
 * seed moves exactly like a replay in the game. Returns one record per run.
 * `boxAdvance` (T4 re-measure): each played key is answered correctly, so
 * its box moves up one — the planner then rotates to new facts instead of
 * re-picking the same lowest-box ones. Measurement only; the planner itself
 * is unchanged.
 */
export function simulateLessonRuns(
  lessonN: number,
  runs: number,
  opts: {
    profileId?: string;
    draw?: DrawItem;
    freshDraw?: boolean;
    boxAdvance?: boolean;
    stats?: Record<FactKey, FactStat>;
  } = {},
): RunRecord[] {
  const { profileId = SIM_PROFILE } = opts;
  const { draw, endRun } = drawFor(opts);
  const stats = cloneStats(opts.stats ?? syntheticStats(plannableKeys(lessonN)));
  const lessonKeys = plannableKeys(lessonN);
  const allSigs: string[][] = [];
  for (let r = 0; r < runs; r++) {
    const totalAttempts = lessonKeys.reduce((sum, k) => sum + (stats[k]?.attempts ?? 0), 0);
    const seed = lessonSeedFor(lessonN, profileId, totalAttempts);
    const keys = planLessonRun(lessonN, stats, mulberry32(seed));
    const runRng = mulberry32(seed ^ DRAW_XOR);
    allSigs.push(keys.map((k) => signatureOfKey(k, stats, runRng, draw)));
    endRun();
    // R174: stamp lastSeenAt with the run number (+1, so a played key sorts
    // after a never-played one) when boxes advance, so the planner's
    // least-recently-seen tie-break can rotate the run to fresh keys.
    if (opts.boxAdvance) advanceAttemptsCorrect(stats, keys, r + 1);
    else advanceAttempts(stats, keys);
  }
  return recordRuns(allSigs);
}

/**
 * Simulates `days` of daily practice from `stats`. Each played key is marked
 * seen today (noon UTC, so the day number is stable across timezones), so the
 * due rotation moves like in the game. Returns one record per day.
 */
export function simulateDailyDays(
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  days: number,
  opts: { profileId?: string; startDay?: number; draw?: DrawItem; freshDraw?: boolean } = {},
): RunRecord[] {
  const { profileId = SIM_PROFILE, startDay = 20000 } = opts;
  const { draw, endRun } = drawFor(opts);
  const simStats = cloneStats(stats);
  const allSigs: string[][] = [];
  for (let d = 0; d < days; d++) {
    const today = startDay + d;
    const seed = dailySeed(today, profileId);
    const keys = planDailySet({ stats: simStats, today, seed });
    const runRng = mulberry32(seed ^ DRAW_XOR);
    allSigs.push(keys.map((k) => signatureOfKey(k, simStats, runRng, draw)));
    endRun();
    for (const k of keys) {
      const s = simStats[k];
      if (s) {
        s.attempts += 1;
        s.lastSeenAt = today * 86_400_000 + 12 * 3_600_000;
      }
    }
  }
  return recordRuns(allSigs);
}

/**
 * Replays the daily set twice on the SAME day (anti-repeat Phase 3, R136/Q2):
 * the second run plans with the same per-day seed, but the fresh-draw state
 * carries the first run's items in `seen`, so it must draw a new set. The
 * second record's `seenInPreviousRuns` is the replay overlap (0 = new set).
 */
export function simulateDailyReplay(
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  opts: { profileId?: string; startDay?: number } = {},
): RunRecord[] {
  const { profileId = SIM_PROFILE, startDay = 20000 } = opts;
  const { draw, endRun } = drawFor({ freshDraw: true });
  const simStats = cloneStats(stats);
  const allSigs: string[][] = [];
  const seed = dailySeed(startDay, profileId);
  for (let r = 0; r < 2; r++) {
    const keys = planDailySet({ stats: simStats, today: startDay, seed });
    const runRng = mulberry32(seed ^ DRAW_XOR);
    allSigs.push(keys.map((k) => signatureOfKey(k, simStats, runRng, draw)));
    endRun();
    for (const k of keys) {
      const s = simStats[k];
      if (s) {
        s.attempts += 1;
        s.lastSeenAt = startDay * 86_400_000 + 12 * 3_600_000;
      }
    }
  }
  return recordRuns(allSigs);
}

/** Synthetic daily profile: every skill attempted, boxes spread 1–5, all due
 * on day 0 (last seen exactly one interval ago). */
export function syntheticDailyStats(
  skillIds: readonly string[],
  startDay: number,
): Record<FactKey, FactStat> {
  const stats = syntheticStats(skillIds.map((id) => skillKey(id)));
  for (const s of Object.values(stats)) {
    s.lastSeenAt = (startDay - dailyIntervalDays(s.box)) * 86_400_000 + 12 * 3_600_000;
  }
  return stats;
}

/**
 * Simulates `rounds` reasoning rounds over `skills` (least-attempted first,
 * like `chooseReasoningSkill`). One item per round. Returns one record per round.
 */
export function simulateLevelRounds(
  skills: readonly string[],
  rounds: number,
  seed: number,
  opts: { draw?: DrawItem; freshDraw?: boolean; stats?: Record<FactKey, FactStat> } = {},
): RunRecord[] {
  const { draw, endRun } = drawFor(opts);
  const stats = cloneStats(opts.stats ?? syntheticStats(skills.map((id) => skillKey(id))));
  const rng = mulberry32(seed);
  const allSigs: string[][] = [];
  for (let i = 0; i < rounds; i++) {
    const skillId = chooseReasoningSkill(stats, skills);
    const item = draw(skillId, skillTierOf(stats[skillKey(skillId)]), rng);
    allSigs.push([itemSignature(item)]);
    endRun();
    advanceAttempts(stats, [skillKey(skillId)]);
  }
  return recordRuns(allSigs);
}
