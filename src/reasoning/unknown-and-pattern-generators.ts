// Find the unknown (KNTT T1 B3, B13) and number patterns (dãy số, luyện tập). Tier 3 unknowns
// need a calculation on the other side first; tier 3 patterns hide a middle term too.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import {
  GENERIC_NOUNS,
  NO_ANIMAL_NOUNS,
  numberChoiceStep,
  numberStep,
  pickName,
  pickNames,
  reasoningItem,
  ref,
} from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningStep } from './reasoning-types';

const ASK_X = ref('askUnknown');

/** Phase 02: the same unknown in two wordings ("Dấu ? là số nào?" / "Tìm số còn thiếu:"). */
const unknownStory = (rng: Rng, text: string) =>
  ref(pick(rng, ['unknownEq', 'unknownEqFind'] as const), { text });

function unknownSteps(
  rng: () => number,
  tier: SkillTier,
  x: number,
  trap: number,
  part?: { text: string; value: number },
): ReasoningStep[] {
  if (tier === 1)
    return [numberChoiceStep(rng, ASK_X, x, [{ value: trap, misconception: 'wrong-inverse' }])];
  if (tier === 2 || !part) return [numberStep(ASK_X, x)];
  return [numberStep(ref('askPart', { text: part.text }), part.value), numberStep(ASK_X, x)];
}

/** `? + a = s`, `a + ? = s`, `s − ? = b`, `? − a = b`; tier 3: `? − a = b × c`. */
export const unknownAddSub: ReasoningGenerator = (rng, tier) => {
  const cap = Math.min(TIER_RANGES[tier].maxAddend + 10, MAX_NUMBER);
  if (tier === 3) {
    const b = randInt(rng, 2, 9);
    const c = randInt(rng, 2, Math.floor(60 / b));
    const a = randInt(rng, 1, MAX_NUMBER - b * c);
    const text = `? − ${a} = ${b} × ${c}`;
    const steps = unknownSteps(rng, tier, b * c + a, 0, { text: `${b} × ${c}`, value: b * c });
    return reasoningItem('unknown-add-sub', tier, unknownStory(rng, text), steps, [
      b * c,
      b * c + a,
    ]);
  }
  const s = randInt(rng, 10, cap);
  const a = randInt(rng, 1, s - 1);
  const form = randInt(rng, 0, tier === 1 ? 1 : 3);
  const [text, x, trap] = [
    [`? + ${a} = ${s}`, s - a, s + a],
    [`${a} + ? = ${s}`, s - a, s + a],
    [`${s} − ? = ${a}`, s - a, s + a],
    [`? − ${a} = ${s - a}`, s, s - 2 * a],
  ][form] as [string, number, number];
  const steps = unknownSteps(rng, tier, x, trap);
  return reasoningItem('unknown-add-sub', tier, unknownStory(rng, text), steps, [x]);
};

/** `? × n = p`, `n × ? = p`, `p : ? = q`, `? : n = q`; tier 3: `? × n = a + b`. */
export const unknownMulDiv: ReasoningGenerator = (rng, tier) => {
  const factors = TIER_RANGES[tier].factors;
  const n = pick(rng, factors);
  const q = randInt(rng, 2, tier === 1 ? 5 : Math.min(10, Math.floor(MAX_NUMBER / n)));
  const p = n * q;
  if (tier === 3) {
    const a = randInt(rng, 1, p - 1);
    const text = `? × ${n} = ${a} + ${p - a}`;
    const steps = unknownSteps(rng, tier, q, 0, { text: `${a} + ${p - a}`, value: p });
    return reasoningItem('unknown-mul-div', tier, unknownStory(rng, text), steps, [p, q]);
  }
  const form = randInt(rng, 0, 3);
  const [text, x, trap] = [
    [`? × ${n} = ${p}`, q, p - n],
    [`${n} × ? = ${p}`, q, p - n],
    [`${p} : ? = ${q}`, n, p - q],
    [`? : ${n} = ${q}`, p, q - n > 0 ? q - n : n + q],
  ][form] as [string, number, number];
  const steps = unknownSteps(rng, tier, x, trap);
  return reasoningItem('unknown-mul-div', tier, unknownStory(rng, text), steps, [x]);
};

/** M2: tier 3 picks between the old frame and the new one (boxes/bags, sum/teacher). */
const UNKNOWN_ADD_SUB_WP_T3_FORMS: readonly FormOption<'pack' | 'bags'>[] = [
  { form: 'pack', minTier: 3 },
  { form: 'bags', minTier: 3 },
];
const UNKNOWN_MUL_DIV_WP_T3_FORMS: readonly FormOption<'sum' | 'teacher'>[] = [
  { form: 'sum', minTier: 3 },
  { form: 'teacher', minTier: 3 },
];

/** Word-problem form of the same 4 add/sub unknowns (B3): the story names who has what,
 * and the missing number is a count of things, not a bare equation. Tier 3 packs the
 * remaining count as `b` boxes of `c` each, like the bare `? − a = b × c`. */
export const unknownAddSubWp: ReasoningGenerator = (rng, tier) => {
  const cap = Math.min(TIER_RANGES[tier].maxAddend + 10, MAX_NUMBER);
  if (tier === 3) {
    const b = randInt(rng, 2, 9);
    // R325: the packed remainder plus the given amount is the child's own
    // start total — at most 40 things (the bare ? − a = b × c keeps 60).
    const c = randInt(rng, 2, Math.floor(39 / b));
    const a = randInt(rng, 1, 40 - b * c);
    const [who1, who2] = pickNames(rng);
    // R328 B2: the T3 stories pack the remainder into bags — no animals.
    const item = pick(rng, NO_ANIMAL_NOUNS);
    const form = pickForm(rng, tier, UNKNOWN_ADD_SUB_WP_T3_FORMS);
    const story = ref(form === 'bags' ? 'unknownWpSubBags' : 'unknownWpSubPack', {
      who1,
      who2,
      a,
      b,
      c,
      item,
    });
    const steps = unknownSteps(rng, tier, b * c + a, 0, { text: `${b} × ${c}`, value: b * c });
    return reasoningItem('unknown-add-sub-wp', tier, story, steps, [b * c, b * c + a]);
  }
  // R325: the child's start and final totals are at most 40 things (T1's
  // cap is already 40; T2's was 70).
  const s = randInt(rng, 10, Math.min(cap, 40));
  const a = randInt(rng, 1, s - 1);
  const form = randInt(rng, 0, tier === 1 ? 1 : 3);
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, GENERIC_NOUNS);
  const [key, params, x, trap] = [
    ['unknownWpAddFirst', { who1, who2, a, s, item }, s - a, s + a],
    ['unknownWpAddSecond', { who1, who2, a, s, item }, s - a, s + a],
    ['unknownWpSubSecond', { who1, who2, a, s, item }, s - a, s + a],
    ['unknownWpSubFirst', { who1, who2, a, b: s - a, item }, s, s - 2 * a],
  ][form] as [string, Record<string, number | string>, number, number];
  const steps = unknownSteps(rng, tier, x, trap);
  return reasoningItem('unknown-add-sub-wp', tier, ref(key, params), steps, [x]);
};

/** Word-problem form of the same 4 mul/div unknowns (B13): boxes, packs and fair shares.
 * Tier 3 hides the total as the sum of two children's counts, like `? × n = a + b`. */
export const unknownMulDivWp: ReasoningGenerator = (rng, tier) => {
  const factors = TIER_RANGES[tier].factors;
  const n = pick(rng, factors);
  // R325: the hidden total is the child's own — at most 40 things (the bare
  // ? × n = p keeps 100; T1's q ≤ 5 already caps its total at 25).
  const q = randInt(rng, 2, tier === 1 ? 5 : Math.min(10, Math.floor(40 / n)));
  const p = n * q;
  if (tier === 3) {
    const a = randInt(rng, 1, p - 1);
    const [who1, who2] = pickNames(rng);
    // R328 B2: the teacher form packs the two children's items into boxes.
    const item = pick(rng, NO_ANIMAL_NOUNS);
    const form = pickForm(rng, tier, UNKNOWN_MUL_DIV_WP_T3_FORMS);
    const story = ref(form === 'teacher' ? 'unknownWpMulTeacher' : 'unknownWpMulSum', {
      who1,
      who2,
      a,
      b: p - a,
      n,
      item,
    });
    const steps = unknownSteps(rng, tier, q, 0, { text: `${a} + ${p - a}`, value: p });
    return reasoningItem('unknown-mul-div-wp', tier, story, steps, [p, q]);
  }
  const form = randInt(rng, 0, 3);
  const who1 = pickName(rng);
  // R328 B2: three of the four forms pack items into boxes — no animals.
  const item = pick(rng, NO_ANIMAL_NOUNS);
  const [key, params, x, trap] = [
    ['unknownWpMulBoxes', { who1, n, p, item }, q, p - n],
    ['unknownWpMulEach', { who1, n, p, item }, q, p - n],
    ['unknownWpDivBoxes', { who1, p, q, item }, n, p - q],
    ['unknownWpDivShare', { who1, n, q, item }, p, q - n > 0 ? q - n : n + q],
  ][form] as [string, Record<string, number | string>, number, number];
  const steps = unknownSteps(rng, tier, x, trap);
  return reasoningItem('unknown-mul-div-wp', tier, ref(key, params), steps, [x]);
};
