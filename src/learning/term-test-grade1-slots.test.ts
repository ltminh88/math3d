// Grade-1 term-test slots: ten areas over blocks 1, 2 and 5, tiers 5/3/2,
// pools wide enough for a fresh test each time, and a review stage that is
// the missed skill's own stage, stepping back inside its block while locked.
// The review table below is copied by hand from the agreed slot table, never
// recomputed with the function under test.
import { describe, expect, it } from 'vitest';
import { GRADE1_STAGES } from '../grade1/grade1-stages';
import { itemSignature } from '../practice/item-fingerprint';
import { dialogRenderable, itemForSkill } from '../practice/item-for-skill';
import { mulberry32 } from './seeded-rng';
import { GRADE1_TERM_TEST_SLOTS, reviewStageOf } from './term-test-grade1-slots';

/** Hand-copied skill -> stage that teaches it, for every skill in the pools. */
const REVIEW_STAGE: Readonly<Record<string, number>> = {
  'g1-count-to-5': 1,
  'g1-count-to-10': 2,
  'g1-more-less': 3,
  'g1-signs': 4,
  'g1-how-many-and': 5,
  'g1-number-sequence': 6,
  'g1-join-groups': 7,
  'g1-add-within-10': 8,
  'g1-take-some-away': 9,
  'g1-take-within-10': 10,
  'g1-compare-sums': 11,
  'g1-match-sums': 11,
  'g1-picture-story': 12,
  'g1-flat-shapes': 22,
  'g1-count-shapes': 23,
  'g1-box-and-cube': 24,
  'g1-where-is-it': 25,
};

const poolIds = GRADE1_TERM_TEST_SLOTS.flatMap((slot) => slot.pool);
const uniqueIds = [...new Set(poolIds)];
const stars = (lit: readonly number[]): number[] => {
  const out = new Array<number>(29).fill(0);
  for (const stage of lit) out[stage - 1] = 1;
  return out;
};

describe('grade-1 term-test slots', () => {
  it('has the ten agreed areas at tiers 5/3/2, each pool still holding its agreed skills', () => {
    expect(GRADE1_TERM_TEST_SLOTS.map((slot) => slot.area)).toEqual([
      'counting',
      'more-less',
      'parts-and-sequence',
      'add-10',
      'take-10',
      'compare-sums',
      'flat-shapes',
      'solids-and-places',
      'picture-stories',
      'challenge',
    ]);
    expect(GRADE1_TERM_TEST_SLOTS.map((slot) => slot.tier)).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 3, 3]);
    // Contains, not equals: a later skill may join a pool without this
    // table being rewritten, but an agreed skill may never leave it.
    const agreedPools: readonly (readonly string[])[] = [
      ['g1-count-to-10', 'g1-count-to-5'],
      ['g1-more-less', 'g1-signs'],
      ['g1-how-many-and', 'g1-number-sequence'],
      ['g1-join-groups', 'g1-add-within-10'],
      ['g1-take-some-away', 'g1-take-within-10'],
      ['g1-compare-sums', 'g1-match-sums'],
      ['g1-flat-shapes', 'g1-count-shapes'],
      ['g1-box-and-cube', 'g1-where-is-it'],
      ['g1-picture-story', 'g1-join-groups', 'g1-take-some-away'],
      [
        'g1-how-many-and',
        'g1-number-sequence',
        'g1-compare-sums',
        'g1-match-sums',
        'g1-add-within-10',
        'g1-take-within-10',
      ],
    ];
    GRADE1_TERM_TEST_SLOTS.forEach((slot, i) => {
      for (const id of agreedPools[i] ?? []) expect(slot.pool, slot.area).toContain(id);
    });
  });

  it('only pools skills of blocks 1, 2 and 5; the hand-copied table is in the pools', () => {
    for (const [id, home] of Object.entries(REVIEW_STAGE)) {
      expect(uniqueIds, id).toContain(id);
      expect(GRADE1_STAGES.find((one) => one.skills.includes(id))?.stage, id).toBe(home);
    }
    for (const id of uniqueIds) {
      const stage = GRADE1_STAGES.find((one) => one.skills.includes(id))?.stage;
      expect(
        stage !== undefined && ((stage >= 1 && stage <= 12) || (stage >= 22 && stage <= 25)),
        id,
      ).toBe(true);
    }
  });

  it('keeps g1-signs at tier 1 only', () => {
    for (const slot of GRADE1_TERM_TEST_SLOTS)
      if (slot.pool.includes('g1-signs')) expect(slot.tier).toBe(1);
  });

  it('every pooled skill draws renderable items, 60 distinct within 2000 draws', () => {
    for (const slot of GRADE1_TERM_TEST_SLOTS) {
      for (const id of slot.pool) {
        const rng = mulberry32(20261229);
        const seen = new Set<string>();
        for (let draw = 0; draw < 2000 && seen.size < 60; draw++) {
          const item = itemForSkill(id, rng, slot.tier);
          expect(item.skillId, id).toBe(id);
          expect(item.tier, id).toBe(slot.tier);
          expect(dialogRenderable(item), id).toBe(true);
          seen.add(`${itemSignature(item)}|${(item as { numbers?: string }).numbers ?? ''}`);
        }
        expect(seen.size, `${id} tier ${slot.tier}`).toBeGreaterThanOrEqual(60);
      }
    }
  });
});

describe('reviewStageOf', () => {
  it('opens the hand-copied stage for every pooled skill once it is open', () => {
    const all = stars(Array.from({ length: 29 }, (_, i) => i + 1));
    for (const id of Object.keys(REVIEW_STAGE))
      expect(reviewStageOf(id, all), id).toBe(REVIEW_STAGE[id]);
  });

  it('steps back to the block start while the target is locked, no stars', () => {
    expect(reviewStageOf('g1-number-sequence', stars([]))).toBe(1);
    expect(reviewStageOf('g1-picture-story', stars([]))).toBe(7);
    expect(reviewStageOf('g1-where-is-it', stars([]))).toBe(22);
    expect(reviewStageOf('g1-count-to-5', stars([]))).toBe(1);
    expect(reviewStageOf('g1-join-groups', stars([]))).toBe(7);
    expect(reviewStageOf('g1-flat-shapes', stars([]))).toBe(22);
  });

  it('keeps an open target, and steps back only to the nearest open stage', () => {
    // Star on stage 5 opens 6; target 6 stays.
    expect(reviewStageOf('g1-number-sequence', stars([5]))).toBe(6);
    // Stars up to 3 open 4, but 6 is still locked: nearest open before it is 4.
    expect(reviewStageOf('g1-number-sequence', stars([1, 2, 3]))).toBe(4);
    // Block 2: stars on 7 and 8 open 9; target 12 steps back to 9.
    expect(reviewStageOf('g1-picture-story', stars([7, 8]))).toBe(9);
    // Block 5: star on 22 opens 23; target 25 steps back to 23.
    expect(reviewStageOf('g1-where-is-it', stars([22]))).toBe(23);
  });

  it('a star in the middle of a block opens its own stage and the next', () => {
    // Only stage 10 has a star: 10 stays open, 11 opens, 12 steps back to 11.
    expect(reviewStageOf('g1-take-within-10', stars([10]))).toBe(10);
    expect(reviewStageOf('g1-compare-sums', stars([10]))).toBe(11);
    expect(reviewStageOf('g1-picture-story', stars([10]))).toBe(11);
    // Only stage 24 has a star: 24 and 25 open, 23 steps back to 22.
    expect(reviewStageOf('g1-box-and-cube', stars([24]))).toBe(24);
    expect(reviewStageOf('g1-where-is-it', stars([24]))).toBe(25);
    expect(reviewStageOf('g1-count-shapes', stars([24]))).toBe(22);
  });

  it('throws for a skill no stage teaches', () => {
    expect(() => reviewStageOf('g1-no-such-skill', stars([]))).toThrow();
  });
});
