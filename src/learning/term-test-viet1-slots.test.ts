// Grade-1 Vietnamese term-test slots: the agreed ten areas in order, tiers
// 5/3/2, stages 1-12 and 17 covered once each, and a thousand planned tests
// with no skill drawn twice. The table below is copied by hand from the
// agreed slot table, never recomputed from the slots under test.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from './seeded-rng';
import { planTermTest } from './term-test-plan';
import { reviewStageOfViet, VIET1_TERM_TEST_SLOTS } from './term-test-viet1-slots';

const AGREED = [
  {
    area: 'reading-words',
    tier: 1,
    pool: ['viet1-stage1', 'viet1-stage2', 'viet1-stage4'],
    kinds: ['picture-word', 'word-picture', 'listen-picture', 'true-false'],
  },
  {
    area: 'listen-and-read',
    tier: 1,
    pool: ['viet1-stage5'],
    kinds: ['listen-word', 'picture-word', 'word-picture'],
  },
  {
    area: 'rhymes-and-pictures',
    tier: 1,
    pool: ['viet1-stage6'],
    kinds: ['match', 'picture-word', 'word-picture'],
  },
  {
    area: 'matching-sentences',
    tier: 1,
    pool: ['viet1-stage9'],
    kinds: ['match-sentence'],
  },
  {
    area: 'reading-a-story',
    tier: 1,
    pool: ['viet1-stage17'],
    kinds: ['passage-question', 'passage-picture'],
  },
  {
    area: 'spelling-and-tones',
    tier: 2,
    pool: ['viet1-stage3'],
    kinds: ['fix-spelling', 'picture-word-tone'],
  },
  {
    area: 'rhymes-and-sentences',
    tier: 2,
    pool: ['viet1-stage11'],
    kinds: ['fill-rhyme', 'fix-sentence'],
  },
  { area: 'sentence-order', tier: 2, pool: ['viet1-stage10'], kinds: ['order'] },
  {
    area: 'rhymes-with-ending-sounds',
    tier: 3,
    pool: ['viet1-stage7', 'viet1-stage8'],
    kinds: ['fill-last', 'fix-final', 'split', 'true-false', 'fill-rhyme', 'find-rhyme'],
  },
  {
    area: 'hard-rhymes-and-sentences',
    tier: 3,
    pool: ['viet1-stage12'],
    kinds: ['sentence-picture', 'split', 'find-rhyme', 'order'],
  },
] as const;

describe('grade-1 Vietnamese term-test slots', () => {
  it('has the ten agreed slots in order, at tiers 5/3/2', () => {
    expect(VIET1_TERM_TEST_SLOTS).toEqual(AGREED);
    expect(VIET1_TERM_TEST_SLOTS.map((slot) => slot.tier)).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 3, 3]);
  });

  it('covers stages 1-12 and 17, with no stage in two slots', () => {
    const stages = VIET1_TERM_TEST_SLOTS.flatMap((slot) =>
      slot.pool.map((id) => Number(id.replace('viet1-stage', ''))),
    );
    expect([...stages].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 17]);
    expect(new Set(stages).size).toBe(stages.length);
  });

  it('plans a thousand tests with no skill drawn twice in one test', () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const { keys, tiers } = planTermTest(VIET1_TERM_TEST_SLOTS, mulberry32(seed));
      expect(keys, `seed ${seed}`).toHaveLength(10);
      expect(new Set(keys).size, `seed ${seed}`).toBe(10);
      expect(tiers, `seed ${seed}`).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 3, 3]);
    }
  });
});

describe('reviewStageOfViet', () => {
  it('steps back to the first open stage of the block with no stars', () => {
    expect(reviewStageOfViet('viet1-stage4', [])).toBe(1);
    expect(reviewStageOfViet('viet1-stage8', [])).toBe(5);
    expect(reviewStageOfViet('viet1-stage12', [])).toBe(9);
    expect(reviewStageOfViet('viet1-stage17', [])).toBe(17);
  });

  it('opens the target itself once the stage before it has a star', () => {
    expect(reviewStageOfViet('viet1-stage4', [1, 1, 1])).toBe(4);
    expect(reviewStageOfViet('viet1-stage12', [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1])).toBe(12);
  });

  it('throws for a skill that is not a Vietnamese stage', () => {
    expect(() => reviewStageOfViet('viet1-stage99', [])).toThrow();
    expect(() => reviewStageOfViet('g1-count-to-5', [])).toThrow();
  });
});
