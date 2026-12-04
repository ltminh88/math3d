import { describe, expect, it } from 'vitest';
import { dailyRewardPopText, questionReward, starsFor, tieredReward, traceTier } from './scoring';

describe('scoring', () => {
  it('rewards first-try, hinted and wrong answers', () => {
    expect(questionReward({ correct: true, firstTry: true, usedHint: false })).toEqual({
      xp: 10,
      coins: 5,
    });
    expect(questionReward({ correct: true, firstTry: true, usedHint: true })).toEqual({
      xp: 5,
      coins: 5,
    });
    // R285/R286: a second-try correct answer pays half the coins (2), not
    // the full 5 — the old expectation {xp: 5, coins: 5} is gone by the
    // author's (VLM) decision of 2026-12-02.
    expect(questionReward({ correct: true, firstTry: false, usedHint: false })).toEqual({
      xp: 5,
      coins: 2,
    });
    expect(questionReward({ correct: false, firstTry: false, usedHint: true })).toEqual({
      xp: 0,
      coins: 0,
    });
  });

  it('tieredReward (R285/R286): 0 wrong pays full, 1 pays half, 2+ pays nothing', () => {
    const full = { xp: 10, coins: 5 };
    expect(tieredReward(0, false, full)).toEqual({ xp: 10, coins: 5 });
    expect(tieredReward(0, true, full)).toEqual({ xp: 5, coins: 5 });
    expect(tieredReward(1, false, full)).toEqual({ xp: 5, coins: 2 });
    expect(tieredReward(1, true, full)).toEqual({ xp: 2, coins: 2 });
    expect(tieredReward(2, false, full)).toEqual({ xp: 0, coins: 0 });
    expect(tieredReward(2, true, full)).toEqual({ xp: 0, coins: 0 });
    expect(tieredReward(3, false, full)).toEqual({ xp: 0, coins: 0 });
    // A coins-only path (practice/daily/lesson): full 5, half 2, none 0.
    const coinsOnly = { xp: 0, coins: 5 };
    expect(tieredReward(0, false, coinsOnly)).toEqual({ xp: 0, coins: 5 });
    expect(tieredReward(1, false, coinsOnly)).toEqual({ xp: 0, coins: 2 });
    expect(tieredReward(2, false, coinsOnly)).toEqual({ xp: 0, coins: 0 });
  });

  it('questionReward tiers by wrongAnswers.length (R285/R286)', () => {
    const base = { correct: true, firstTry: true, usedHint: false, wrongAnswers: [] as number[] };
    expect(questionReward(base)).toEqual({ xp: 10, coins: 5 });
    expect(questionReward({ ...base, firstTry: false, wrongAnswers: [13] })).toEqual({
      xp: 5,
      coins: 2,
    });
    expect(questionReward({ ...base, firstTry: false, wrongAnswers: [13, 14] })).toEqual({
      xp: 0,
      coins: 0,
    });
    expect(questionReward({ ...base, firstTry: false, wrongAnswers: [13, 14, 15] })).toEqual({
      xp: 0,
      coins: 0,
    });
    // A hint-ladder result carries the count, not the answers.
    expect(
      questionReward({ correct: true, firstTry: false, usedHint: true, wrongCount: 1 }),
    ).toEqual({
      xp: 2,
      coins: 2,
    });
    expect(
      questionReward({ correct: true, firstTry: false, usedHint: false, wrongCount: 2 }),
    ).toEqual({
      xp: 0,
      coins: 0,
    });
  });

  it('questionReward tiers by missCount, never by wrongAnswers alone (R289)', () => {
    const base = { correct: true, firstTry: false, usedHint: false, wrongAnswers: [] as number[] };
    // A choice/match/order wrong never lands in wrongAnswers — the tier
    // still counts it: 1 miss pays half even with an empty wrongAnswers.
    expect(questionReward({ ...base, missCount: 1 })).toEqual({ xp: 5, coins: 2 });
    expect(questionReward({ ...base, missCount: 2 })).toEqual({ xp: 0, coins: 0 });
    // missCount wins over a longer wrongAnswers list when both are present.
    expect(questionReward({ ...base, missCount: 0, wrongAnswers: [13, 14] })).toEqual({
      xp: 10,
      coins: 5,
    });
    // A revealed answer pays nothing, whatever its miss count.
    expect(questionReward({ ...base, correct: false, missCount: 0 })).toEqual({
      xp: 0,
      coins: 0,
    });
    // A coins-only path (practice/daily/lesson) scales only the coins.
    const coinsOnly = { xp: 0, coins: 5 };
    expect(questionReward({ ...base, firstTry: true, missCount: 0 }, coinsOnly)).toEqual({
      xp: 0,
      coins: 5,
    });
    expect(questionReward({ ...base, missCount: 1 }, coinsOnly)).toEqual({ xp: 0, coins: 2 });
    expect(questionReward({ ...base, missCount: 2 }, coinsOnly)).toEqual({ xp: 0, coins: 0 });
    expect(questionReward({ ...base, correct: false, missCount: 0 }, coinsOnly)).toEqual({
      xp: 0,
      coins: 0,
    });
  });

  it('traceTier pays full / half / nothing for a trace letter (R289/R290)', () => {
    // The island round and the daily item share this helper: a first-try
    // letter pays full, one failed drag pays half, a demo or a third
    // attempt pays nothing.
    const base = {
      budgetMisses: 0,
      traceMisses: 0,
      isTrace: true,
      usedHint: false,
      firstTry: true,
    };
    const full = { xp: 10, coins: 5 };
    const tier = (input: Partial<typeof base>) => traceTier({ ...base, ...input });
    const reward = (input: Partial<typeof base>) =>
      questionReward({ correct: true, ...tier(input), usedHint: input.usedHint ?? false }, full);
    expect(tier({})).toEqual({ missCount: 0, firstTry: true });
    expect(reward({})).toEqual({ xp: 10, coins: 5 });
    expect(tier({ traceMisses: 1, firstTry: false })).toEqual({ missCount: 1, firstTry: false });
    expect(reward({ traceMisses: 1, firstTry: false })).toEqual({ xp: 5, coins: 2 });
    expect(tier({ usedHint: true, firstTry: false })).toEqual({ missCount: 2, firstTry: false });
    expect(reward({ usedHint: true, firstTry: false })).toEqual({ xp: 0, coins: 0 });
    expect(tier({ traceMisses: 2, firstTry: false })).toEqual({ missCount: 2, firstTry: false });
    expect(reward({ traceMisses: 2, firstTry: false })).toEqual({ xp: 0, coins: 0 });
    // A hint on a non-trace item never tops the count up: only the XP halves.
    expect(tier({ isTrace: false, usedHint: true })).toEqual({ missCount: 0, firstTry: true });
    expect(reward({ isTrace: false, usedHint: true })).toEqual({ xp: 5, coins: 5 });
    // A budget miss on a trace item counts the same as a failed drag.
    expect(tier({ budgetMisses: 1, firstTry: false })).toEqual({ missCount: 1, firstTry: false });
  });

  it('traceTier: on a two-choice item any miss pays nothing, no miss pays full', () => {
    const base = {
      budgetMisses: 0,
      traceMisses: 0,
      isTrace: false,
      anyMissPaysNothing: true,
      usedHint: false,
      firstTry: true,
    };
    const full = { xp: 10, coins: 5 };
    const reward = (input: Partial<typeof base>) =>
      questionReward({ correct: true, ...traceTier({ ...base, ...input }), usedHint: false }, full);
    expect(traceTier(base)).toEqual({ missCount: 0, firstTry: true });
    expect(reward({})).toEqual({ xp: 10, coins: 5 });
    expect(traceTier({ ...base, budgetMisses: 1, firstTry: false })).toEqual({
      missCount: 2,
      firstTry: false,
    });
    expect(reward({ budgetMisses: 1, firstTry: false })).toEqual({ xp: 0, coins: 0 });
    // Any other kind keeps the second-try tier.
    expect(reward({ anyMissPaysNothing: false, budgetMisses: 1, firstTry: false })).toEqual({
      xp: 5,
      coins: 2,
    });
  });

  it('traceTier: every tile the game placed counts as a miss', () => {
    const base = {
      budgetMisses: 0,
      traceMisses: 0,
      isTrace: false,
      usedHint: false,
      firstTry: true,
    };
    const full = { xp: 10, coins: 5 };
    const coins = (input: Partial<typeof base> & { placedTiles?: number }) => {
      const usedHint = input.usedHint ?? false;
      return questionReward({ correct: true, ...traceTier({ ...base, ...input }), usedHint }, full)
        .coins;
    };
    expect(traceTier({ ...base, placedTiles: 0 })).toEqual({ missCount: 0, firstTry: true });
    expect(coins({ placedTiles: 0 })).toBe(5);
    expect(traceTier({ ...base, placedTiles: 1, usedHint: true, firstTry: false })).toEqual({
      missCount: 1,
      firstTry: false,
    });
    expect(coins({ placedTiles: 1, usedHint: true, firstTry: false })).toBe(2);
    expect(coins({ placedTiles: 2, usedHint: true, firstTry: false })).toBe(0);
    expect(coins({ placedTiles: 1, budgetMisses: 1, usedHint: true, firstTry: false })).toBe(0);
    expect(traceTier({ ...base, placedTiles: 1 }).firstTry).toBe(false);
  });

  it('dailyRewardPopText shows the coins actually paid, nothing at the zero tier (R289/R290)', () => {
    const base = { correct: true, firstTry: true, usedHint: false, wrongAnswers: [] as number[] };
    expect(dailyRewardPopText({ ...base, missCount: 0 })).toBe('+5 xu');
    expect(dailyRewardPopText({ ...base, missCount: 1, firstTry: false })).toBe('+2 xu');
    expect(dailyRewardPopText({ ...base, missCount: 2, firstTry: false })).toBeNull();
    expect(dailyRewardPopText({ ...base, correct: false, missCount: 0 })).toBeNull();
  });

  it('awards stars at the thresholds', () => {
    const t = (firstTryClean: number, hintsUsed = 0, completed = true) => ({
      total: 10,
      firstTryClean,
      hintsUsed,
      completed,
    });
    expect(starsFor(t(9))).toBe(3);
    expect(starsFor(t(9, 1))).toBe(3);
    expect(starsFor(t(9, 2))).toBe(2);
    expect(starsFor(t(7))).toBe(2);
    expect(starsFor(t(6))).toBe(1);
    expect(starsFor(t(10, 0, false))).toBe(0);
    expect(starsFor({ total: 0, firstTryClean: 0, hintsUsed: 0, completed: true })).toBe(0);
  });
});
