// Word problems (phase 09): 1–2 steps, reused contexts, random names and objects.
// Tiers: T1 one step with no carry, T2 one step with one carry or two steps with none,
// T3 two steps with a carry or one step with two carries / a borrow across a zero.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { pickNames } from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { pickAddPair, pickSubPair } from './add-sub-generators';
import { hasOwner, ownedPair, ownerFor, type StorySpan } from './add-sub-story-contexts';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_1000, RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import { countAddCarries, countSubBorrows } from './carry-count';

/** A sub pair with a ≠ b (the compare frame needs two different counts). */
function pickSubPairNoEqual(rng: Rng, maxSum: number, tier: SkillTier): [number, number] {
  let [a, b] = pickSubPair(rng, maxSum, tier);
  for (let t = 0; t < 20 && a === b; t++) [a, b] = pickSubPair(rng, maxSum, tier);
  return [a, b];
}

/** One step: has a, buys b more / gives b away / has more than a friend, plus
 *  the Phase 8 frames — missing addend (has a, wants c), start unknown (bought
 *  b more / gave b away, now has c), and compare-less (who has fewer, by how
 *  many). The story never prints the answer: the missing addend and the start
 *  amount stay hidden, so the child must work backwards. */
function oneStep(rng: Rng, tier: SkillTier, maxSum: number, skillId: string) {
  const frame = pick(rng, [
    'add',
    'sub',
    'compare',
    'compareLess',
    'missingAddend',
    'startUnknown',
  ] as const);
  const addPair = () => pickAddPair(rng, maxSum, tier);
  const subPair = () => pickSubPairNoEqual(rng, maxSum, tier);
  // Numbers first: the owner follows the largest number — any number
  // (operands, result or the answer itself) counts — and holds at least the
  // amount the story says it has.
  const has = (a: number, b: number): StorySpan => ({ max: a + b, holding: a });
  if (frame === 'missingAddend') {
    const { a, b, name, nameMid, item } = ownedPair(rng, addPair, has, 'buys');
    return arithmeticItem(skillId, tier, ref('wpMissingAddend', { name, item, a, c: a + b }), [
      numberStep(ref('askNeedMore', { name: nameMid, item }), b),
    ]);
  }
  if (frame === 'startUnknown') {
    if (rng() < 0.5) {
      const [a, b] = addPair();
      const c = a + b;
      const { ctx, name, nameMid, item } = ownerFor(rng, { max: c, holding: c });
      return arithmeticItem(
        skillId,
        tier,
        ref(ctx?.addStart ?? 'wpStartUnknownAdd', { name, item, b, c }),
        [numberStep(ref('askStart', { name: nameMid, item }), a)],
      );
    }
    // The answer (a = c + b) can reach ≥ 1000 while b and c stay small, so it
    // counts for the owner too — a big answer needs a big-number story — and
    // what is left (c) is an amount the owner has.
    const left = (a: number, b: number): StorySpan => ({ max: a, holding: a - b });
    const { ctx, a, b, name, nameMid, item } = ownedPair(rng, subPair, left);
    return arithmeticItem(
      skillId,
      tier,
      ref(ctx?.giveStart ?? 'wpStartUnknownSub', { name, item, b, c: a - b }),
      [numberStep(ref('askStart', { name: nameMid, item }), a)],
    );
  }
  if (frame === 'add') {
    const { ctx, a, b, name, nameMid, item } = ownedPair(rng, addPair, has);
    return arithmeticItem(skillId, tier, ref(ctx?.add ?? 'wpAddHave', { name, item, a, b }), [
      numberStep(ref('askTotal', { name: nameMid, item }), a + b),
    ]);
  }
  if (frame === 'sub') {
    const [a, b] = subPair();
    const { ctx, name, nameMid, item } = ownerFor(rng, { max: a, holding: a });
    return arithmeticItem(skillId, tier, ref(ctx?.give ?? 'wpSubGive', { name, item, a, b }), [
      numberStep(ref('askLeft', { name: nameMid, item }), a - b),
    ]);
  }
  // Compare and compare-less share the story; only the ask differs — "how many
  // more does A have" vs "how many fewer does B have". The answer is the same
  // difference (a > b by construction, so it is never negative). Both names
  // open a sentence in the story and sit mid-sentence in the ask, and both
  // amounts are what an owner has.
  const both = (a: number, b: number): StorySpan => ({ max: a, holding: b });
  const { ctx, a, b, item } = ownedPair(rng, subPair, both, 'compares');
  const [name1, name2] = ctx ? [ctx.nameA, ctx.nameB] : pickNames(rng);
  const [mid1, mid2] = ctx ? [ctx.nameAMid, ctx.nameBMid] : [name1, name2];
  const ask = frame === 'compareLess' ? 'askFewer' : 'askMore';
  return arithmeticItem(skillId, tier, ref('wpCompare', { name: name1, name2, item, a, b }), [
    numberStep(ref(ask, { name: mid1, name2: mid2, item }), a - b),
  ]);
}

/** Two steps: has a, buys b, then buys c more / gives c away. */
function twoStep(rng: Rng, tier: SkillTier, maxSum: number, skillId: string) {
  const isAdd = rng() < 0.5;
  const minOperand = maxSum >= RANGE_100000 ? 10000 : maxSum >= RANGE_10000 ? 1000 : 10;
  for (let t = 0; t < 500; t++) {
    const a = randInt(rng, minOperand, maxSum - 20);
    if (maxSum - a - 10 < minOperand) continue;
    const b = randInt(rng, minOperand, maxSum - a - 10);
    const first = a + b;
    if (first > maxSum - minOperand) continue;
    const c = isAdd ? randInt(rng, minOperand, maxSum - first) : randInt(rng, minOperand, first);
    const total =
      countAddCarries(a, b) + (isAdd ? countAddCarries(first, c) : countSubBorrows(first, c));
    if (tier === 2 && total !== 0) continue;
    if (tier === 3 && total < 1) continue;
    const final = isAdd ? first + c : first - c;
    // The owner follows the largest number (operands, intermediate or final)
    // and holds at least what the story starts it with.
    const span = { max: Math.max(a, b, c, first, final), holding: a };
    if (!hasOwner(span)) continue;
    const { ctx, name, nameMid, item } = ownerFor(rng, span);
    if (isAdd)
      return arithmeticItem(
        skillId,
        tier,
        ref(ctx?.addTwoStep ?? 'wpTwoStepAdd', { name, item, a, b, c }),
        [
          numberStep(
            ref(ctx?.askAfterFirstAdd ?? 'askAfterFirstBuy', { name: nameMid, item }),
            first,
          ),
          numberStep(ref('askFinalTotal', { name: nameMid, item }), final),
        ],
        [first],
      );
    return arithmeticItem(
      skillId,
      tier,
      ref(ctx?.giveTwoStep ?? 'wpTwoStepLeft', { name, item, a, b, c }),
      [
        numberStep(ref(ctx?.askAfterAdd ?? 'askAfterBuy', { name: nameMid, item }), first),
        numberStep(ref('askFinalLeft', { name: nameMid, item }), final),
      ],
      [first],
    );
  }
  // Fallback: it starts with 300 and ends with 500, so a school, library,
  // bookshop or fruit shop owns it — never a named child with 100 of everything.
  const { ctx, name, nameMid, item } = ownerFor(rng, { max: 500, holding: 300 });
  return arithmeticItem(
    skillId,
    tier,
    ref(ctx?.addTwoStep ?? 'wpTwoStepAdd', { name, item, a: 300, b: 100, c: 100 }),
    [
      numberStep(ref(ctx?.askAfterFirstAdd ?? 'askAfterFirstBuy', { name: nameMid, item }), 400),
      numberStep(ref('askFinalTotal', { name: nameMid, item }), 500),
    ],
    [400],
  );
}

const wordProblem =
  (skillId: string, maxSum: number): ReasoningGenerator =>
  (rng, tier) => {
    const twoStepAt = tier === 1 ? false : tier === 2 ? rng() < 0.5 : rng() < 0.7;
    return twoStepAt ? twoStep(rng, tier, maxSum, skillId) : oneStep(rng, tier, maxSum, skillId);
  };

export const WORD_PROBLEM_GENERATORS: Record<string, ReasoningGenerator> = {
  'add-sub-1000-wp': wordProblem('add-sub-1000-wp', RANGE_1000),
  'add-sub-10000-wp': wordProblem('add-sub-10000-wp', RANGE_10000),
  'add-sub-100000-wp': wordProblem('add-sub-100000-wp', RANGE_100000),
};
