// Word problems (phase 10): 1–2 steps, reused contexts, random names and objects.
// 2-digit WPs (B23, B26) stay one step; div WPs ask "cần ít nhất bao nhiêu hộp?"
// and round up when there is a remainder.
// Big-number contexts (le, 22/11): counts in the hundreds belong to a warehouse, a
// library or a school — never to one child's marbles or sweets. The 2-digit forms
// keep the personal nouns.
// (R328: the 3-digit mul forms live in mul-3d-word-problems.ts now.)
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { FOOD_NOUNS, pickName, pickNoun } from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { mulWp3d } from './mul-3d-word-problems';

/** Re-exported for the phase-11 large word problems (mul-div-large-word-problems.ts). */
export { BIG_THEN_SUB, BIG_TIMES } from './mul-3d-word-problems';

/** Collective owners for the T3 word problem (R326): a class owns the boxes,
 * so the two-carry pair fits — a named child never owns more than 40 things.
 * T1 keeps no carry (ones < 10), T2 keeps one carry (ones 10–19); T3 keeps
 * two carries (ones ≥ 20) like the bare mul-2d-1d T3. */
const MUL_WP_CLASSES = ['Lớp 3A', 'Lớp 3B', 'Lớp 3C'] as const;

/** M2: a second situation — the same items lined up in rows instead of boxes. */
const MUL_WP_FORMS: readonly FormOption<'groups' | 'rows'>[] = [
  { form: 'groups', minTier: 1 },
  { form: 'rows', minTier: 1 },
];

/** One step: n boxes with the same count in each. T1/T2 totals are capped at
 *  40 (a named child's things, R325); T3 belongs to a class (R326) and may
 *  reach 99, the skill cap. The pair is drawn for the word problem instead of
 *  reusing pickMulPair's ≤ 99 range, so the tier's carry rule stays exact. */
const mulWp2d: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, MUL_WP_FORMS);
  // Fallback pair by tier (the loop above always finds one in practice):
  // T1 no carry, T2 one carry, T3 two carries; T1/T2 totals ≤ 40, T3 ≤ 99.
  let per = tier === 1 ? 12 : tier === 2 ? 15 : 15;
  let n = tier === 3 ? 4 : 2;
  const cap = tier === 3 ? 99 : 40;
  for (let t = 0; t < 500; t++) {
    const a = randInt(rng, 11, cap);
    const b = randInt(rng, 2, 9);
    if (a * b > cap) continue;
    const ones = (a % 10) * b;
    if (tier === 1 && ones >= 10) continue;
    if (tier === 2 && (ones < 10 || ones >= 20)) continue;
    if (tier === 3 && ones < 20) continue;
    per = a;
    n = b;
    break;
  }
  // R326: T3 belongs to a class; T1/T2 belong to a named child.
  const name = tier === 3 ? pick(rng, MUL_WP_CLASSES) : pickName(rng);
  const item = pickNoun(rng);
  const story =
    form === 'rows'
      ? ref('wpMulRows', { name, item, per, n })
      : ref('wpMulGroups', { name, item, per, n });
  return arithmeticItem('mul-2d-1d-wp', tier, story, [
    numberStep(ref('askTotal', { name, item }), per * n),
  ]);
};

/** M2: a second situation — the same share, onto plates instead of among friends. */
const DIV_SHARE_FORMS: readonly FormOption<'share' | 'plates'>[] = [
  { form: 'share', minTier: 1 },
  { form: 'plates', minTier: 1 },
];

/** One step: share a items equally among b friends. */
function divShare(rng: Rng, tier: SkillTier) {
  const form = pickForm(rng, tier, DIV_SHARE_FORMS);
  const name = pickName(rng);
  // Plates hold food, not books (review B1) — the plates form draws food nouns only.
  const item = form === 'plates' ? pick(rng, FOOD_NOUNS) : pickNoun(rng);
  const story =
    form === 'plates'
      ? (a: number, b: number) => ref('wpDivPlates', { name, item, a, b })
      : (a: number, b: number) => ref('wpDivShare', { name, item, a, b });
  const ask = form === 'plates' ? ref('askEachPlate', { item }) : ref('askEach', { item });
  for (let t = 0; t < 500; t++) {
    const b = randInt(rng, 2, 9);
    // R325: the child owns the shared total — at most 40 things.
    const q = randInt(rng, 2, Math.floor(40 / b));
    const a = q * b;
    if (a < 21) continue;
    return arithmeticItem('div-2d-1d-wp', tier, story(a, b), [numberStep(ask, q)]);
  }
  const name2 = pickName(rng);
  return arithmeticItem(
    'div-2d-1d-wp',
    tier,
    ref(form === 'plates' ? 'wpDivPlates' : 'wpDivShare', { name: name2, item, a: 36, b: 4 }),
    [numberStep(ask, 9)],
  );
}

/** M2: a second situation — the same packing, into groups instead of boxes. */
const DIV_BOXES_FORMS: readonly FormOption<'boxes' | 'groups'>[] = [
  { form: 'boxes', minTier: 1 },
  { form: 'groups', minTier: 1 },
];

/** One or two steps: a items, b per box. T2 asks "cần ít nhất bao nhiêu hộp?"
 *  (round up). T3 asks three steps in order — full boxes, leftover, boxes needed
 *  to hold them all — because the leftover only makes sense once the full boxes
 *  are counted. */
function divBoxes(rng: Rng, tier: SkillTier) {
  const form = pickForm(rng, tier, DIV_BOXES_FORMS);
  const name = pickName(rng);
  const item = pickNoun(rng);
  const storyKey = form === 'groups' ? 'wpDivGroups' : 'wpDivBoxes';
  const askOne = form === 'groups' ? ref('askGroups') : ref('askBoxes');
  const askFull = form === 'groups' ? ref('askFullGroups') : ref('askFullBoxes');
  for (let t = 0; t < 500; t++) {
    const b = randInt(rng, 2, 9);
    // R325: the child owns the packed total — at most 40 things.
    const q = randInt(rng, 2, Math.floor(40 / b));
    const r = randInt(rng, 1, b - 1);
    const a = q * b + r;
    if (a < 21 || a > 40) continue;
    const boxes = q + 1;
    if (tier === 2)
      return arithmeticItem('div-2d-1d-wp', tier, ref(storyKey, { name, item, a, b }), [
        numberStep(askOne, boxes),
      ]);
    return arithmeticItem(
      'div-2d-1d-wp',
      tier,
      ref(storyKey, { name, item, a, b }),
      [
        numberStep(askFull, q),
        numberStep(ref('askLeftover', { item }), r),
        numberStep(askOne, boxes),
      ],
      [q, r],
    );
  }
  return arithmeticItem(
    'div-2d-1d-wp',
    tier,
    ref(storyKey, { name, item, a: 38, b: 4 }),
    tier === 2
      ? [numberStep(askOne, 10)]
      : [
          numberStep(askFull, 9),
          numberStep(ref('askLeftover', { item }), 2),
          numberStep(askOne, 10),
        ],
    tier === 2 ? [] : [9, 2],
  );
}

/** 2-digit div WP: T1 share equally, T2 boxes (round up), T3 boxes + the leftover. */
const divWp2d: ReasoningGenerator = (rng, tier) =>
  tier === 1 ? divShare(rng, tier) : divBoxes(rng, tier);

export const MUL_DIV_WP_GENERATORS: Record<string, ReasoningGenerator> = {
  'mul-2d-1d-wp': mulWp2d,
  'mul-3d-1d-wp': mulWp3d,
  'div-2d-1d-wp': divWp2d,
};
