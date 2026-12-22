// Word-problem forms of the add/sub and mul/div unknowns (KNTT T1 B3, B13): the story names
// who has what, and the missing number is a count of things, not a bare equation. The steps
// are the bare unknowns' own (unknown-and-pattern-generators.ts).
import { pick, randInt } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { nounsWithinCap } from './child-noun-caps';
import { BOX_NOUNS } from './div-rem-contexts';
import { NO_ANIMAL_NOUNS, pickName, pickNames, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator } from './reasoning-types';
import { unknownSteps } from './unknown-and-pattern-generators';
import type { STORY_QUESTION_VI } from './unknown-story-question-strings';

/** Tier 3 picks between two frames for the same numbers (boxes/bags, sum/teacher). */
const UNKNOWN_ADD_SUB_WP_T3_FORMS: readonly FormOption<'pack' | 'bags'>[] = [
  { form: 'pack', minTier: 3 },
  { form: 'bags', minTier: 3 },
];
const UNKNOWN_MUL_DIV_WP_T3_FORMS: readonly FormOption<'sum' | 'teacher'>[] = [
  { form: 'sum', minTier: 3 },
  { form: 'teacher', minTier: 3 },
];

/** What each story hides, as the question that ends it. */
const STORY_QUESTIONS: Readonly<Record<string, keyof typeof STORY_QUESTION_VI>> = {
  unknownWpAddFirst: 'askHadAtFirst',
  unknownWpAddSecond: 'askGivenMore',
  unknownWpSubSecond: 'askGivenAway',
  unknownWpSubFirst: 'askHadAtFirst',
  unknownWpSubPack: 'askHadAtFirst',
  unknownWpSubBags: 'askHadAtFirst',
  unknownWpMulBoxes: 'askBoxesOwned',
  unknownWpMulEach: 'askInEachBox',
  unknownWpDivBoxes: 'askBoxesFilled',
  unknownWpDivShare: 'askHadAtFirst',
  unknownWpMulSum: 'askBoxesFilled',
  unknownWpMulTeacher: 'askBoxesFilled',
};

/** The question of `story`, with the names and the things that story mentions. */
function storyQuestion(story: string, params: Readonly<Record<string, number | string>>) {
  const named = Object.entries(params).filter(([name]) => /^(who1|who2|item)$/.test(name));
  return ref(STORY_QUESTIONS[story] as string, Object.fromEntries(named));
}

/** What a teacher collects from two pupils to pack into boxes: their stationery. */
const TEACHER_NOUNS = ['i:notebook', 'i:pencil', 'i:eraser', 'i:crayon'] as const;

/** Word-problem form of the same 4 add/sub unknowns (B3): the story names who has what,
 * and the missing number is a count of things, not a bare equation. Tier 3 packs the
 * remaining count as `b` boxes of `c` each (the part reads `c × b`). */
export const unknownAddSubWp: ReasoningGenerator = (rng, tier) => {
  const cap = Math.min(TIER_RANGES[tier].maxAddend + 10, MAX_NUMBER);
  if (tier === 3) {
    const b = randInt(rng, 2, 9);
    // The packed remainder plus the given amount is the child's own start total: at
    // most 40 things (the bare ? − a = b × c keeps 60).
    const c = randInt(rng, 2, Math.floor(39 / b));
    const a = randInt(rng, 1, 40 - b * c);
    const [who1, who2] = pickNames(rng);
    // The remainder goes into boxes or bags, which flowers and books never do.
    const item = pick(rng, nounsWithinCap(BOX_NOUNS, a + b * c));
    const form = pickForm(rng, tier, UNKNOWN_ADD_SUB_WP_T3_FORMS);
    const key = form === 'bags' ? 'unknownWpSubBags' : 'unknownWpSubPack';
    const params = { who1, who2, a, b, c, item };
    const part = { text: `${c} × ${b}`, value: b * c };
    const steps = unknownSteps(rng, tier, b * c + a, 0, part, storyQuestion(key, params));
    return reasoningItem('unknown-add-sub-wp', tier, ref(key, params), steps, [b * c, b * c + a]);
  }
  // The child's start and final totals are at most 40 things, s the larger of them.
  const s = randInt(rng, 10, Math.min(cap, 40));
  const a = randInt(rng, 1, s - 1);
  const form = randInt(rng, 0, tier === 1 ? 1 : 3);
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, nounsWithinCap(NO_ANIMAL_NOUNS, s));
  const [key, params, x, trap] = [
    ['unknownWpAddFirst', { who1, who2, a, s, item }, s - a, s + a],
    ['unknownWpAddSecond', { who1, who2, a, s, item }, s - a, s + a],
    ['unknownWpSubSecond', { who1, who2, a, s, item }, s - a, s + a],
    ['unknownWpSubFirst', { who1, who2, a, b: s - a, item }, s, s - 2 * a],
  ][form] as [string, Record<string, number | string>, number, number];
  const steps = unknownSteps(rng, tier, x, trap, undefined, storyQuestion(key, params));
  return reasoningItem('unknown-add-sub-wp', tier, ref(key, params), steps, [x]);
};

/** Word-problem form of the same 4 mul/div unknowns (B13): boxes, packs and fair shares.
 * Tier 3 hides the total as the sum of two children's counts, like `? × n = a + b`. */
export const unknownMulDivWp: ReasoningGenerator = (rng, tier) => {
  const factors = TIER_RANGES[tier].factors;
  const n = pick(rng, factors);
  // The hidden total is the child's own: at most 40 things (the bare ? × n = p keeps 100;
  // tier 1's q ≤ 5 already caps its total at 25).
  const q = randInt(rng, 2, tier === 1 ? 5 : Math.min(10, Math.floor(40 / n)));
  const p = n * q;
  if (tier === 3) {
    const a = randInt(rng, 1, p - 1);
    const [who1, who2] = pickNames(rng);
    const form = pickForm(rng, tier, UNKNOWN_MUL_DIV_WP_T3_FORMS);
    // Both forms pack the two children's things into boxes.
    const pool = form === 'teacher' ? TEACHER_NOUNS : nounsWithinCap(BOX_NOUNS, Math.max(a, p - a));
    const item = pick(rng, pool);
    const key = form === 'teacher' ? 'unknownWpMulTeacher' : 'unknownWpMulSum';
    const params = { who1, who2, a, b: p - a, n, item };
    const part = { text: `${a} + ${p - a}`, value: p };
    const steps = unknownSteps(rng, tier, q, 0, part, storyQuestion(key, params));
    return reasoningItem('unknown-mul-div-wp', tier, ref(key, params), steps, [p, q]);
  }
  const form = randInt(rng, 0, 3);
  const who1 = pickName(rng);
  // Three of the four forms pack the things into boxes; the last shares them out by hand.
  const item = pick(rng, nounsWithinCap(form === 3 ? NO_ANIMAL_NOUNS : BOX_NOUNS, p));
  const [key, params, x, trap] = [
    ['unknownWpMulBoxes', { who1, n, p, item }, q, p - n],
    ['unknownWpMulEach', { who1, n, p, item }, q, p - n],
    ['unknownWpDivBoxes', { who1, p, q, item }, n, p - q],
    ['unknownWpDivShare', { who1, n, q, item }, p, q - n > 0 ? q - n : n + q],
  ][form] as [string, Record<string, number | string>, number, number];
  const steps = unknownSteps(rng, tier, x, trap, undefined, storyQuestion(key, params));
  return reasoningItem('unknown-mul-div-wp', tier, ref(key, params), steps, [x]);
};
