// 3-digit mul word problems (split from mul-div-word-problems.ts, R328 —
// no behavior change): a warehouse / library / school buys boxes, then uses
// some up (two steps), or has b times as much as another (one step).
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_999 } from './arithmetic-ranges';
import { countMulCarries, countSubBorrows } from './carry-count';
import { pickMulPair } from './mul-generators';

/** A big-number two-step context: the story key, the step-1 key (which asks how much
 *  was bought in all — one purchase only, so never "Sau lần mua thứ nhất"), and the
 *  `i:` item for the generic final step. Exported for the phase-11 large word
 *  problems, which reuse the same contexts. */
export const BIG_THEN_SUB = [
  { story: 'wpMulThenSubRice', askFirst: 'askTotalBoughtRice', item: 'i:riceKg' },
  { story: 'wpMulThenSubBooks', askFirst: 'askTotalBoughtBooks', item: 'i:book' },
  { story: 'wpMulThenSubSchool', askFirst: 'askTotalBoughtSchool', item: 'i:book' },
] as const;

/** A big-number "gấp n lần" context: the story key and its step key. Exported for
 *  the phase-11 large word problems, which reuse the same contexts. */
export const BIG_TIMES = [
  { story: 'wpMulTimesRice', ask: 'askTotalRice' },
  { story: 'wpMulTimesBooks', ask: 'askTotalBooks' },
  { story: 'wpMulTimesStudents', ask: 'askTotalStudents' },
] as const;

/** Two steps: a warehouse / library / school buys n boxes with the same count, then
 *  uses c up. Step 1 asks how much was bought in all (a single purchase). */
function mulThenSub(rng: Rng, tier: SkillTier, wantZero: boolean) {
  const ctx = pick(rng, BIG_THEN_SUB);
  for (let t = 0; t < 500; t++) {
    const per = randInt(rng, 101, 999);
    const n = randInt(rng, 2, 9);
    const total = per * n;
    if (total > RANGE_999) continue;
    const c = randInt(rng, 10, total);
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
