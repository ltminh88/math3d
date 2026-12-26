import { defineStrings } from '../i18n/i18n';
import { formatNumber } from '../numbers/numbers-format';
import type { DeltaLevel } from './learning-types';
import { replayCoins, runReplayTier } from './replay-pay';
import { payUnder, type RewardPolicy } from './reward-policy';

/** The coin unit is "xu" in Vietnamese, "coins" in English (like the level bonus lines). */
const ts = defineStrings('scoring', {
  vi: { coinsPop: '+{coins} xu', englishCoinsPop: '+{coins} xu tiếng Anh' },
  en: { coinsPop: '+{coins} coins', englishCoinsPop: '+{coins} English coins' },
});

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
  /** Absent = 'full'. 'half' pays half the tier, 'praise-only' nothing; learning is unchanged. */
  rewardPolicy?: RewardPolicy;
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
  const paid = payUnder(r.rewardPolicy, tieredReward(wrongCount, r.usedHint, full));
  const tier = runReplayTier();
  if (tier === 'none') return { xp: paid.xp, coins: 0 };
  return tier === 'half' ? { xp: paid.xp, coins: replayCoins(paid.coins) } : paid;
}

export interface TraceTierInput {
  /** Misses the budget recorded (picks/numbers). */
  budgetMisses: number;
  /** Failed trace drags the pad reported (they never reach the budget). */
  traceMisses: number;
  /** This round is a trace-letter item. */
  isTrace: boolean;
  /** A kind where one miss narrows the answer to a guess (true-false, number-pictures): any miss pays nothing. */
  anyMissPaysNothing?: boolean;
  /** Tiles the game placed for the child; each counts as a miss (spelling). */
  placedTiles?: number;
  /** A hint was used (on trace, a hint always plays a demo). */
  usedHint: boolean;
  /** The budget's firstTry: no miss and no demo assist. */
  firstTry: boolean;
}

/**
 * R289/R290: the handwriting tier, shared by the English island round and
 * the English daily item (both used to compute it inline). A failed drag
 * counts like a wrong answer (1 = half, 2+ = nothing); a demo-assisted
 * trace pays nothing even with fewer than 2 misses, so a demo tops the
 * count up to 2. firstTry also requires zero misses — a failed drag or a
 * demo means the letter does not advance its Leitner box (reviewer R290:
 * not learned yet, so not up; no box drop, no phantom attempts).
 * An any-miss-pays-nothing item tops any miss up to 2 the same way.
 */
export function traceTier(input: TraceTierInput): { missCount: number; firstTry: boolean } {
  let missCount = input.budgetMisses + input.traceMisses + (input.placedTiles ?? 0);
  if (input.isTrace && input.usedHint && missCount < 2) missCount = 2;
  if (input.anyMissPaysNothing && missCount === 1) missCount = 2;
  return { missCount, firstTry: input.firstTry && missCount === 0 };
}

/**
 * R289/R290: the reward pop for a solved daily skill item — the coins
 * actually paid, or null at the zero tier (no pop). The same
 * questionReward the practice run pays from, so the pop and the wallet
 * agree.
 */
export function dailyRewardPopText(
  outcome: QuestionResult & { wrongAnswers?: readonly unknown[]; missCount?: number },
): string | null {
  const reward = questionReward(outcome, { xp: 0, coins: COINS_PER_CORRECT });
  return reward.coins > 0 ? coinsPopText(reward.coins) : null;
}

/** The floating "+N coins" pop over a solved answer. */
export function coinsPopText(coins: number): string {
  return ts('coinsPop', { coins: formatNumber(coins) });
}

/** The floating pop for English-island coins (the E wallet). */
export function englishCoinsPopText(coins: number): string {
  return ts('englishCoinsPop', { coins: formatNumber(coins) });
}

export interface SessionTally {
  total: number;
  firstTryClean: number;
  hintsUsed: number;
  completed: boolean;
}

/** Hints a run may use and still earn 3 stars: one per 6 items, never fewer than 1. */
export function threeStarHintAllowance(total: number): number {
  return Math.max(1, Math.floor(total / 6));
}

/** 3 stars: >= 90% first-try (no hint) and <= the hint allowance; 2: >= 70%; 1: completed; 0: abandoned. */
export function starsFor(t: SessionTally): 0 | 1 | 2 | 3 {
  if (!t.completed || t.total <= 0) return 0;
  const ratio = t.firstTryClean / t.total;
  if (ratio >= 0.9 && t.hintsUsed <= threeStarHintAllowance(t.total)) return 3;
  if (ratio >= 0.7) return 2;
  return 1;
}

/** What a run played to the end stores for its level. */
export function levelOfRun(stage: number, stars: number, bestScore: number): DeltaLevel {
  if (stage <= 1) return { stars, bestScore };
  // Stage 1 keeps the level's `stars` (and its first-completion bonus); a later stage records
  // only its own slot, so it never overwrites stage 1's stars.
  const stageStars = Array.from({ length: stage }, (_, i) => (i === stage - 1 ? stars : 0));
  return { stars: 0, bestScore, stageStars };
}
