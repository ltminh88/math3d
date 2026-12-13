// Word problems (phase 09): 1–2 steps, reused contexts, random names and objects.
// Tiers: T1 one step with no carry, T2 one step with one carry or two steps with none,
// T3 two steps with a carry or one step with two carries / a borrow across a zero.
import { pick, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { pickNames } from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { pickAddPair, pickSubPair } from './add-sub-generators';
import { hasOwner, ownedPair, ownerFor, type StorySpan } from './add-sub-story-contexts';
import {
  flatTriple,
  lastResortTriple,
  regroupTriple,
  type Triple,
} from './add-sub-two-step-numbers';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_1000, RANGE_10000, RANGE_100000 } from './arithmetic-ranges';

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
  // (operands, result or the answer itself) counts —, holds at least the
  // amount the story says it has, and moves no less than its size deals in.
  const has = (a: number, b: number): StorySpan => ({ max: a + b, holding: a, moved: b });
  if (frame === 'missingAddend') {
    // A collective needs some number in all and is asked what it must buy or
    // get in; a named child wants more.
    const { ctx, a, b, name, nameMid, item } = ownedPair(rng, addPair, has, 'buys');
    const story = ctx ? 'wpMissingAddendNeed' : 'wpMissingAddend';
    const ask = ctx ? (ctx.askNeed ?? 'askNeedBuy') : 'askNeedMore';
    return arithmeticItem(skillId, tier, ref(story, { name, item, a, c: a + b }), [
      numberStep(ref(ask, { name: nameMid, item }), b),
    ]);
  }
  if (frame === 'startUnknown') {
    if (rng() < 0.5) {
      // The start stays hidden in the story but the answer shows it, so it is
      // an amount the owner has too.
      const { ctx, a, b, name, nameMid, item } = ownedPair(rng, addPair, has);
      return arithmeticItem(
        skillId,
        tier,
        ref(ctx?.addStart ?? 'wpStartUnknownAdd', { name, item, b, c: a + b }),
        [numberStep(ref('askStart', { name: nameMid, item }), a)],
      );
    }
    // The answer (a = c + b) can reach ≥ 1000 while b and c stay small, so it
    // counts for the owner too — a big answer needs a big-number story — and
    // what is left (c) is an amount the owner has.
    const left = (a: number, b: number): StorySpan => ({
      max: a,
      holding: a - b,
      moved: Math.min(b, a - b),
    });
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
    const gave = (a: number, b: number): StorySpan => ({
      max: a,
      holding: a,
      moved: Math.min(b, a - b),
    });
    const { ctx, a, b, name, nameMid, item } = ownedPair(rng, subPair, gave);
    return arithmeticItem(skillId, tier, ref(ctx?.give ?? 'wpSubGive', { name, item, a, b }), [
      numberStep(ref('askLeft', { name: nameMid, item }), a - b),
    ]);
  }
  // Compare and compare-less share the story; only the ask differs — "how many
  // more does A have" vs "how many fewer does B have". The answer is the same
  // difference (a > b by construction, so it is never negative). Both names
  // open a sentence in the story and sit mid-sentence in the ask, and both
  // amounts are what an owner has.
  const both = (a: number, b: number): StorySpan => ({ max: a, holding: b, moved: a - b });
  const { ctx, a, b, item } = ownedPair(rng, subPair, both, 'compares');
  const [name1, name2] = ctx ? [ctx.nameA, ctx.nameB] : pickNames(rng);
  const [mid1, mid2] = ctx ? [ctx.nameAMid, ctx.nameBMid] : [name1, name2];
  const ask = frame === 'compareLess' ? 'askFewer' : 'askMore';
  return arithmeticItem(skillId, tier, ref('wpCompare', { name: name1, name2, item, a, b }), [
    numberStep(ref(ask, { name: mid1, name2: mid2, item }), a - b),
  ]);
}

/** The owner of a two-step story follows its largest number, holds what the
 *  story starts with, and moves both amounts and keeps what is left. */
function twoStepSpan({ a, b, c }: Triple, isAdd: boolean): StorySpan {
  const first = a + b;
  const final = isAdd ? first + c : first - c;
  const moved = isAdd ? Math.min(b, c) : Math.min(b, c, final);
  return { max: Math.max(first, final), holding: a, moved };
}

function twoStepItem(rng: Rng, tier: SkillTier, skillId: string, isAdd: boolean, t: Triple) {
  const { a, b, c } = t;
  const first = a + b;
  const { ctx, name, nameMid, item } = ownerFor(rng, twoStepSpan(t, isAdd));
  const story = isAdd ? (ctx?.addTwoStep ?? 'wpTwoStepAdd') : (ctx?.giveTwoStep ?? 'wpTwoStepLeft');
  const askFirst = isAdd
    ? (ctx?.askAfterFirstAdd ?? 'askAfterFirstBuy')
    : (ctx?.askAfterAdd ?? 'askAfterBuy');
  return arithmeticItem(
    skillId,
    tier,
    ref(story, { name, item, a, b, c }),
    [
      numberStep(ref(askFirst, { name: nameMid, item }), first),
      isAdd
        ? numberStep(ref('askFinalTotal', { name: nameMid, item }), first + c)
        : numberStep(ref('askFinalLeft', { name: nameMid, item }), first - c),
    ],
    [first],
  );
}

/** Two steps: has a, gets b more, then gets c more or gives c away — and is
 *  never left with nothing. */
function twoStep(rng: Rng, tier: SkillTier, maxSum: number, skillId: string) {
  const isAdd = rng() < 0.5;
  const fits = (t: Triple): boolean =>
    (isAdd || t.a + t.b - t.c >= 1) && hasOwner(twoStepSpan(t, isAdd));
  for (let t = 0; t < 500; t++) {
    const triple = tier === 3 ? regroupTriple(rng, isAdd, maxSum) : flatTriple(rng, isAdd, maxSum);
    if (triple && fits(triple)) return twoStepItem(rng, tier, skillId, isAdd, triple);
  }
  return twoStepItem(rng, tier, skillId, isAdd, lastResortTriple(maxSum, tier));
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
