import { describe, expect, it } from 'vitest';
import type { EnglishItemKind } from '../english/english-types';
import { rewardPolicyFor } from './reward-policy';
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
  it.each(KINDS)('grade3 + %s', (kind) => {
    expect(rewardPolicyFor('grade3', kind)).toBe(
      PRAISE_ONLY_FOR_GRADE3.has(kind) ? 'praise-only' : 'full',
    );
  });

  it.each(KINDS)('grade1 + %s pays in full', (kind) => {
    expect(rewardPolicyFor('grade1', kind)).toBe('full');
  });

  it('a non-English item is always full', () => {
    expect(rewardPolicyFor('grade3', undefined)).toBe('full');
    expect(rewardPolicyFor('grade1', undefined)).toBe('full');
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
