import { describe, expect, it } from 'vitest';
import type { EnglishItemKind } from '../english/english-types';
import { rewardPolicyFor, runBonusOf } from './reward-policy';
import { questionReward } from './scoring';

const KINDS: readonly EnglishItemKind[] = [
  'listen-pick-picture',
  'match-pairs',
  'order-words',
  'fill-pattern',
  'letter-pick',
  'trace-letter',
  'listen-choose-sentence',
  'read-and-answer',
  'same-initial-sound',
];
const PRAISE_ONLY_FOR_GRADE3 = new Set<EnglishItemKind>(['letter-pick', 'trace-letter']);

describe('rewardPolicyFor', () => {
  it.each(KINDS)('grade3 + %s on LOOK', (kind) => {
    expect(rewardPolicyFor('grade3', kind, 'look')).toBe(
      PRAISE_ONLY_FOR_GRADE3.has(kind) ? 'praise-only' : 'full',
    );
  });

  it.each(KINDS)('grade3 + %s on CEC: half, letters stay praise-only', (kind) => {
    expect(rewardPolicyFor('grade3', kind, 'cec')).toBe(
      PRAISE_ONLY_FOR_GRADE3.has(kind) ? 'praise-only' : 'half',
    );
  });

  it('the owner table: grade3 CEC, grade3 LOOK, grade1 CEC', () => {
    expect(rewardPolicyFor('grade3', 'match-pairs', 'cec')).toBe('half');
    expect(rewardPolicyFor('grade3', 'letter-pick', 'cec')).toBe('praise-only');
    expect(rewardPolicyFor('grade3', 'trace-letter', 'cec')).toBe('praise-only');
    expect(rewardPolicyFor('grade3', 'match-pairs', 'look')).toBe('full');
    expect(rewardPolicyFor('grade1', 'match-pairs', 'cec')).toBe('full');
  });

  it.each(KINDS)('grade1 + %s pays in full on both books', (kind) => {
    expect(rewardPolicyFor('grade1', kind, 'cec')).toBe('full');
    expect(rewardPolicyFor('grade1', kind, 'look')).toBe('full');
  });

  it('a non-English item is always full', () => {
    expect(rewardPolicyFor('grade3', undefined, undefined)).toBe('full');
    expect(rewardPolicyFor('grade1', undefined, undefined)).toBe('full');
  });
});

describe('questionReward with a reward policy', () => {
  const clean = { correct: true, firstTry: true, usedHint: false };

  it('praise-only pays no XP and no coins, at any tier and any full reward', () => {
    expect(questionReward({ ...clean, rewardPolicy: 'praise-only' })).toEqual({ xp: 0, coins: 0 });
    expect(questionReward({ ...clean, rewardPolicy: 'praise-only' }, { xp: 0, coins: 5 })).toEqual({
      xp: 0,
      coins: 0,
    });
    expect(
      questionReward({ ...clean, firstTry: false, missCount: 1, rewardPolicy: 'praise-only' }),
    ).toEqual({ xp: 0, coins: 0 });
  });

  it('full and an absent policy keep every #146 tier unchanged', () => {
    for (const rewardPolicy of [undefined, 'full'] as const) {
      expect(questionReward({ ...clean, rewardPolicy })).toEqual({ xp: 10, coins: 5 });
      expect(questionReward({ ...clean, usedHint: true, rewardPolicy })).toEqual({
        xp: 5,
        coins: 5,
      });
      expect(questionReward({ ...clean, firstTry: false, missCount: 1, rewardPolicy })).toEqual({
        xp: 5,
        coins: 2,
      });
      expect(questionReward({ ...clean, missCount: 2, rewardPolicy })).toEqual({ xp: 0, coins: 0 });
      expect(questionReward({ ...clean, rewardPolicy }, { xp: 0, coins: 5 })).toEqual({
        xp: 0,
        coins: 5,
      });
    }
  });
});

describe('questionReward with the half policy', () => {
  const clean = { correct: true, firstTry: true, usedHint: false, rewardPolicy: 'half' } as const;

  it('halves each #146 tier after the tier, floored', () => {
    expect(questionReward(clean)).toEqual({ xp: 5, coins: 2 });
    expect(questionReward({ ...clean, usedHint: true })).toEqual({ xp: 2, coins: 2 });
    expect(questionReward({ ...clean, firstTry: false, missCount: 1 })).toEqual({
      xp: 2,
      coins: 1,
    });
    expect(questionReward({ ...clean, missCount: 2 })).toEqual({ xp: 0, coins: 0 });
    expect(questionReward({ ...clean, correct: false })).toEqual({ xp: 0, coins: 0 });
  });

  it('halves the coins-only daily reward the same way', () => {
    const coinsOnly = { xp: 0, coins: 5 };
    expect(questionReward(clean, coinsOnly)).toEqual({ xp: 0, coins: 2 });
    expect(questionReward({ ...clean, firstTry: false, missCount: 1 }, coinsOnly)).toEqual({
      xp: 0,
      coins: 1,
    });
  });
});

describe('runBonusOf', () => {
  it('a run of only half questions earns half the first-clear bonus', () => {
    expect(runBonusOf(['half', 'half'])).toBe('half');
    expect(runBonusOf(['half', 'praise-only'])).toBe('half');
  });

  it('a run with a full question keeps the full bonus', () => {
    expect(runBonusOf(['half', 'full'])).toBe('full');
    expect(runBonusOf([undefined, 'half'])).toBe('full');
    expect(runBonusOf([])).toBe('full');
  });

  it('a run that paid nothing earns no bonus', () => {
    expect(runBonusOf(['praise-only', 'praise-only'])).toBe('praise-only');
  });
});
