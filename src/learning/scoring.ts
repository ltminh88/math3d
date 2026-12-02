export const XP_FIRST_TRY = 10;
export const XP_WITH_HINT = 5;
export const COINS_PER_CORRECT = 5;
/** R286: the coins a second-try correct answer pays (5 / 2 floored). */
export const REWARD_SECOND_TRY_COINS = 2;

export interface QuestionResult {
  /** Final outcome: false when the answer was revealed or attempts ran out. */
  correct: boolean;
  firstTry: boolean;
  usedHint: boolean;
  /** Wrong picks before the final answer. Callers that know it pass it
   * (hint-ladder states, QuestionOutcomes via `wrongAnswers`); questionReward
   * otherwise derives 0/1 from firstTry, so older callers keep working. */
  wrongCount?: number;
}

/**
 * R285/R286: the one shared reward tier for every path (bridge, island
 * levels, practice runs, daily, lesson, English island, trace-letter).
 * `full` is the path's first-try, no-hint reward; the tier scales it:
 * 0 wrong → full (a hint halves the XP — XP_WITH_HINT on island paths),
 * 1 wrong → half the XP (floored) and REWARD_SECOND_TRY_COINS,
 * ≥2 wrong → nothing. The bridge passes usedHint false: its frozen reward
 * pays 10 XP first-try whether or not a hint was used (R286 tier table
 * lists the bridge full as +10 XP with no hint qualifier). A revealed or
 * otherwise incorrect answer pays nothing, whatever its wrong count.
 */
export function tieredReward(
  wrongCount: number,
  usedHint: boolean,
  full: { xp: number; coins: number },
): { xp: number; coins: number } {
  if (wrongCount >= 2) return { xp: 0, coins: 0 };
  const fullXp = usedHint ? Math.floor(full.xp / 2) : full.xp;
  if (wrongCount === 1) return { xp: Math.floor(fullXp / 2), coins: REWARD_SECOND_TRY_COINS };
  return { xp: fullXp, coins: full.coins };
}

export function questionReward(
  r: QuestionResult & { wrongAnswers?: readonly unknown[]; missCount?: number },
  full: { xp: number; coins: number } = { xp: XP_FIRST_TRY, coins: COINS_PER_CORRECT },
): {
  xp: number;
  coins: number;
} {
  if (!r.correct) return { xp: 0, coins: 0 };
  // R289: the tier reads the true miss count — every wrong answer, whatever
  // its type — never `wrongAnswers` alone (choice/match/order wrongs never
  // land there). `missCount` wins when present; otherwise fall back to the
  // number of wrong answers, the hint-ladder count, or firstTry.
  const wrongCount =
    r.missCount ?? Math.max(r.wrongAnswers?.length ?? 0, r.wrongCount ?? 0, r.firstTry ? 0 : 1);
  return tieredReward(wrongCount, r.usedHint, full);
}

export interface SessionTally {
  total: number;
  firstTryClean: number;
  hintsUsed: number;
  completed: boolean;
}

/** 3 stars: >= 90% first-try (no hint) and <= 1 hint; 2: >= 70%; 1: completed; 0: abandoned. */
export function starsFor(t: SessionTally): 0 | 1 | 2 | 3 {
  if (!t.completed || t.total <= 0) return 0;
  const ratio = t.firstTryClean / t.total;
  if (ratio >= 0.9 && t.hintsUsed <= 1) return 3;
  if (ratio >= 0.7) return 2;
  return 1;
}
