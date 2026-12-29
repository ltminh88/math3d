// The pure term-test planner: one skill per slot, never repeated within a
// test, tiers fixed by the slot, score from first-try answers, and review
// areas in slot order carrying the skill really missed. The grade-1 table
// below is copied by hand from the agreed slot table (its last two slots
// overlap earlier ones); the grade-3 table is the shipped slot file.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from './seeded-rng';
import { GRADE3_TERM_TEST_SLOTS } from './term-test-grade3-slots';
import {
  planTermTest,
  reviewAreas,
  scoreOf,
  type TermTestOutcome,
  type TermTestSlot,
} from './term-test-plan';

/** Hand-copied grade-1 slots: areas in slot order, pools as agreed. */
const GRADE1_SLOTS: readonly TermTestSlot[] = [
  { area: 'counting', tier: 1, pool: ['g1-count-to-10', 'g1-count-to-5'] },
  { area: 'more-less', tier: 1, pool: ['g1-more-less', 'g1-signs'] },
  { area: 'parts-and-sequence', tier: 1, pool: ['g1-how-many-and', 'g1-number-sequence'] },
  { area: 'add-10', tier: 1, pool: ['g1-join-groups', 'g1-add-within-10'] },
  { area: 'take-10', tier: 1, pool: ['g1-take-some-away', 'g1-take-within-10'] },
  { area: 'compare-sums', tier: 2, pool: ['g1-compare-sums', 'g1-match-sums'] },
  { area: 'flat-shapes', tier: 2, pool: ['g1-flat-shapes', 'g1-count-shapes'] },
  { area: 'solids-and-places', tier: 2, pool: ['g1-box-and-cube', 'g1-where-is-it'] },
  {
    area: 'picture-stories',
    tier: 3,
    pool: ['g1-picture-story', 'g1-join-groups', 'g1-take-some-away'],
  },
  {
    area: 'challenge',
    tier: 3,
    pool: [
      'g1-how-many-and',
      'g1-number-sequence',
      'g1-compare-sums',
      'g1-match-sums',
      'g1-add-within-10',
      'g1-take-within-10',
    ],
  },
];

const TABLES: readonly (readonly TermTestSlot[])[] = [GRADE3_TERM_TEST_SLOTS, GRADE1_SLOTS];

describe('planTermTest', () => {
  it('draws ten slots at tiers 5/3/2, each key from its slot pool', () => {
    for (const slots of TABLES) {
      const { keys, tiers } = planTermTest(slots, mulberry32(20261229));
      expect(keys).toHaveLength(10);
      expect(tiers).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 3, 3]);
      keys.forEach((key, i) => {
        expect(key.startsWith('sk:')).toBe(true);
        expect(slots[i]?.pool).toContain(key.slice(3));
      });
    }
  });

  it('never repeats a skill within a test, overlapping pools included', () => {
    for (const slots of TABLES) {
      for (let seed = 1; seed <= 500; seed++) {
        const { keys } = planTermTest(slots, mulberry32(seed));
        expect(new Set(keys).size, `seed ${seed}`).toBe(keys.length);
      }
    }
  });

  it('can draw every pooled skill over many tests and never runs a slot dry', () => {
    // Counted per slot: a skill shared with an earlier slot must still be
    // drawable from this slot itself, not only from the earlier one.
    for (const slots of TABLES) {
      const drawn = slots.map(() => new Set<string>());
      for (let seed = 1; seed <= 2000; seed++) {
        planTermTest(slots, mulberry32(seed)).keys.forEach((key, i) => {
          drawn[i]?.add(key.slice(3));
        });
      }
      slots.forEach((slot, i) => {
        for (const id of slot.pool) expect(drawn[i]?.has(id), `${slot.area} ${id}`).toBe(true);
      });
    }
  });

  it('throws a clear error when a slot has no skill left', () => {
    const slots: readonly TermTestSlot[] = [
      { area: 'a', tier: 1, pool: ['g1-signs'] },
      { area: 'b', tier: 1, pool: ['g1-signs'] },
    ];
    expect(() => planTermTest(slots, mulberry32(1))).toThrow(/b/);
  });

  it('is deterministic for a seed', () => {
    expect(planTermTest(GRADE1_SLOTS, mulberry32(7))).toEqual(
      planTermTest(GRADE1_SLOTS, mulberry32(7)),
    );
  });
});

describe('scoreOf and reviewAreas', () => {
  const outcomes = (firstTry: readonly boolean[]): TermTestOutcome[] =>
    firstTry.map((ok, i) => ({ skillId: `skill-${i}`, firstTry: ok }));

  it('scores one point per first-try answer', () => {
    expect(scoreOf(outcomes([true, true, true, true, true, true, true, true, true, true]))).toBe(
      10,
    );
    expect(
      scoreOf(outcomes([true, false, true, false, false, true, false, false, true, false])),
    ).toBe(4);
    expect(scoreOf([])).toBe(0);
  });

  it('lists missed areas in slot order, capped, with the real missed skill', () => {
    const missed = outcomes([false, true, false, true, false, false, true, true, true, true]);
    expect(reviewAreas(GRADE1_SLOTS, missed)).toEqual([
      { area: 'counting', skillId: 'skill-0' },
      { area: 'parts-and-sequence', skillId: 'skill-2' },
      { area: 'take-10', skillId: 'skill-4' },
    ]);
    expect(reviewAreas(GRADE1_SLOTS, missed, 10)).toHaveLength(4);
    expect(reviewAreas(GRADE1_SLOTS, outcomes(Array(10).fill(true)))).toEqual([]);
  });
});
