// 3-digit mul word problems: a warehouse takes in rice in batches, a book warehouse takes
// in books in lots or a school buys them, then ships or hands some out (two steps), or one
// warehouse, library or school has b times as much as another (one step).
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_999 } from './arithmetic-ranges';
import { countMulCarries, countSubBorrows } from './carry-count';
import { pickMulPair } from './mul-generators';

/** A big-number two-step context: the story key, the step-1 key (which asks how much
 *  came in all — one delivery or purchase only, so never "Sau lần mua thứ nhất"), and
 *  the `i:` item for the generic final step. */
const RICE_THEN_SUB = {
  story: 'wpMulThenSubRice',
  askFirst: 'askTotalBoughtRice',
  item: 'i:riceKg',
} as const;
const BOOKS_THEN_SUB = {
  story: 'wpMulThenSubBooks',
  askFirst: 'askTotalBoughtBooks',
  item: 'i:book',
} as const;
const SCHOOL_THEN_SUB = {
  story: 'wpMulThenSubSchool',
  askFirst: 'askTotalBoughtSchool',
  item: 'i:book',
} as const;
const BIG_THEN_SUB = [RICE_THEN_SUB, BOOKS_THEN_SUB, SCHOOL_THEN_SUB] as const;

/** A big-number "gấp n lần" context: the story key and its step key. */
const RICE_TIMES = { story: 'wpMulTimesRice', ask: 'askTotalRice' } as const;
const BOOKS_TIMES = { story: 'wpMulTimesBooks', ask: 'askTotalBooks' } as const;
const STUDENTS_TIMES = { story: 'wpMulTimesStudents', ask: 'askTotalStudents' } as const;
const BIG_TIMES = [RICE_TIMES, BOOKS_TIMES, STUDENTS_TIMES] as const;

/** The contexts of the 4–5 digit word problems: a school counts a few thousand at
 *  most, so it sits out the numbers that reach tens of thousands, and a library holds
 *  at most 10 000 books, so it sits out the 5-digit ones. */
export const LARGE_THEN_SUB = [RICE_THEN_SUB, BOOKS_THEN_SUB] as const;
export const LARGE_TIMES_4D = [RICE_TIMES, BOOKS_TIMES] as const;
export const LARGE_TIMES_5D = [RICE_TIMES] as const;

/** Two steps: a warehouse or book warehouse takes in, or a school buys, n batches or
 *  lots with the same count, then gives c out but never all of it, so something is left.
 *  Step 1 asks how much came in all (a single delivery or purchase). */
function mulThenSub(rng: Rng, tier: SkillTier, wantZero: boolean) {
  const ctx = pick(rng, BIG_THEN_SUB);
  for (let t = 0; t < 500; t++) {
    const per = randInt(rng, 101, 999);
    const n = randInt(rng, 2, 9);
    const total = per * n;
    if (total > RANGE_999) continue;
    const c = randInt(rng, 10, total);
    if (c === total) continue;
    const carries = countMulCarries(per, n) + countSubBorrows(total, c);
    if (wantZero && carries !== 0) continue;
    if (!wantZero && carries < 1) continue;
    return arithmeticItem(
      'mul-3d-1d-wp',
      tier,
      ref(ctx.story, { per, n, c }),
      [
        numberStep(ref(ctx.askFirst), total),
        numberStep(ref('askFinalLeftBig', { item: ctx.item }), total - c),
      ],
      [total],
    );
  }
  const per = wantZero ? 111 : 115;
  const n = 2;
  const c = wantZero ? 22 : 30;
  const total = per * n;
  return arithmeticItem(
    'mul-3d-1d-wp',
    tier,
    ref(ctx.story, { per, n, c }),
    [
      numberStep(ref(ctx.askFirst), total),
      numberStep(ref('askFinalLeftBig', { item: ctx.item }), total - c),
    ],
    [total],
  );
}

/** One step: one warehouse / library / school has a, another has b times as many. */
function mulTimes(rng: Rng, tier: SkillTier) {
  const [a, b] = pickMulPair(rng, RANGE_999, tier);
  const ctx = pick(rng, BIG_TIMES);
  return arithmeticItem('mul-3d-1d-wp', tier, ref(ctx.story, { a, b }), [
    numberStep(ref(ctx.ask), a * b),
  ]);
}

/** 3-digit mul WP: T1 one step with no carry, T2 one step with one carry or two
 *  steps with none, T3 two steps with a carry or one step with two carries. */
export const mulWp3d: ReasoningGenerator = (rng, tier) => {
  const twoStepAt = tier === 1 ? false : tier === 2 ? rng() < 0.5 : rng() < 0.7;
  return twoStepAt ? mulThenSub(rng, tier, tier === 2) : mulTimes(rng, tier);
};
