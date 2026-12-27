import type { Misconception } from '../reasoning/reasoning-types';
import type { FactStat } from './learning-types';

/** All tuning knobs in one place; playtesting (phase 10) adjusts these only. */
export const LEITNER = {
  minBox: 1,
  maxBox: 5,
  /** First-try correct under this per step advances the box (R213). */
  advanceMs: 8000,
  /** First-try correct under this per step marks the fact fluent (R213). */
  fluentMs: 3000,
  errsKept: 3,
  /** Bugs kept per fact (oldest first). */
  bugsKept: 5,
  /** First tries kept in the `recent` bitmask. */
  recentKept: 10,
} as const;

export interface Attempt {
  correct: boolean;
  /** No wrong answer was given earlier for this question. */
  firstTry: boolean;
  usedHint: boolean;
  ms: number;
  /** Steps the item has (playableSteps); 1 when unknown. The box and fluent
   * thresholds scale by step count (R213): a 5-step item advances under
   * 40 s, a 9-step item under 72 s. */
  steps?: number;
  /** Time to touch the things of the question's picture one by one (grade-1 counting), added to
   * both thresholds after the step count scaled them; absent = nothing to count. */
  countingMs?: number;
  /** The wrong answer given, kept in the error bank. */
  wrongAnswer?: number;
  /** The bug the wrong pick stands for, kept in the bug bank (boost Phase 0). */
  bug?: Misconception;
  sessionNo: number;
  /** epoch ms */
  at: number;
}

export function newFactStat(): FactStat {
  return {
    attempts: 0,
    correct: 0,
    totalMs: 0,
    box: LEITNER.minBox,
    lastSeenSession: 0,
    lastSeenAt: 0,
    streak: 0,
    fluent: false,
    errs: [],
  };
}

/** Pure: returns a new stat. Counters are additive totals (never averages) so sync can add them. */
export function applyAttempt(stat: FactStat, attempt: Attempt): FactStat {
  const next: FactStat = {
    ...stat,
    errs: stat.errs.slice(),
    bugs: stat.bugs?.slice(),
    attempts: stat.attempts + 1,
    totalMs: stat.totalMs + Math.max(0, Math.round(attempt.ms)),
    lastSeenSession: attempt.sessionNo,
    lastSeenAt: attempt.at,
  };
  // `recent` is NOT shifted here: it records one bit per question (1 = solved
  // first-try), and only the recorder knows where a question ends — a choice
  // miss with no numeric wrong adds no attempt, so a per-attempt shift would
  // skip it. The recorder shifts once per question (R79).
  if (!attempt.correct) {
    next.box = Math.max(LEITNER.minBox, stat.box - 1);
    next.streak = 0;
    next.fluent = false;
    if (attempt.wrongAnswer !== undefined) {
      next.errs = [...next.errs, attempt.wrongAnswer].slice(-LEITNER.errsKept);
    }
    if (attempt.bug !== undefined) {
      next.bugs = [...(stat.bugs ?? []), attempt.bug].slice(-LEITNER.bugsKept);
    }
    return next;
  }
  next.correct = stat.correct + 1;
  const clean = attempt.firstTry && !attempt.usedHint;
  // Thresholds are per step (R213): a multi-step item gets 8 s per step to
  // advance the box and 3 s per step to count as fluent. A 1-step item (or
  // an attempt without a step count) keeps the old 8 s / 3 s.
  const steps = Math.max(1, Math.floor(attempt.steps ?? 1));
  const counting = attempt.countingMs ?? 0;
  if (clean && attempt.ms < LEITNER.advanceMs * steps + counting)
    next.box = Math.min(LEITNER.maxBox, stat.box + 1);
  next.streak = clean ? stat.streak + 1 : 0;
  if (clean && attempt.ms < LEITNER.fluentMs * steps + counting) next.fluent = true;
  return next;
}
