import { describe, expect, it } from 'vitest';
import { questionReward, traceTier } from './scoring';

describe('traceTier', () => {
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
});
