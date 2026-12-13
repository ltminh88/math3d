// 2-digit div word problems: T1 shares equally among friends or onto plates, T2 packs
// into boxes or bags and asks "cần ít nhất bao nhiêu hộp?" (round up when there is a
// remainder), T3 asks the full boxes and the leftover first.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import {
  FOOD_NOUNS,
  NO_ANIMAL_NOUNS,
  pickName,
  pickNoun,
} from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';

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
  // R328 B2: boxes and bags hold no animals.
  const item = pick(rng, NO_ANIMAL_NOUNS);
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
export const divWp2d: ReasoningGenerator = (rng, tier) =>
  tier === 1 ? divShare(rng, tier) : divBoxes(rng, tier);
