import { describe, expect, it } from 'vitest';
import { dailyRewardPopText, questionReward, starsFor, tieredReward } from './scoring';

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

  it('3 stars allow max(1, floor(total / 6)) hints (Q38)', () => {
    const t = (total: number, firstTryClean: number, hintsUsed: number) => ({
      total,
      firstTryClean,
      hintsUsed,
      completed: true,
    });
    // 15-item daily: 2 hints allowed, a third drops to 2 stars.
    expect(starsFor(t(15, 14, 2))).toBe(3);
    expect(starsFor(t(15, 14, 3))).toBe(2);
    // 12 items is the first total that allows 2 hints; 11 still allows 1.
    expect(starsFor(t(12, 11, 2))).toBe(3);
    expect(starsFor(t(11, 10, 2))).toBe(2);
    expect(starsFor(t(11, 10, 1))).toBe(3);
    // Short runs never go below 1 allowed hint.
    expect(starsFor(t(5, 5, 1))).toBe(3);
    expect(starsFor(t(5, 5, 2))).toBe(2);
    expect(starsFor(t(1, 1, 1))).toBe(3);
    // 18 items: 3 hints allowed, 4 are not.
    expect(starsFor(t(18, 17, 3))).toBe(3);
    expect(starsFor(t(18, 17, 4))).toBe(2);
    // The 90% first-try bar still applies whatever the hint allowance.
    expect(starsFor(t(15, 13, 0))).toBe(2);
    expect(starsFor(t(15, 14, 0))).toBe(3);
  });
});
