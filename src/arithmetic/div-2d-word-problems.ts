// 2-digit div word problems: T1 shares equally among friends or onto plates, T2 packs
// into boxes or bags and asks "cần ít nhất bao nhiêu hộp?" (round up when there is a
// remainder), T3 asks the full boxes and the leftover first.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { nounsWithinCap } from '../reasoning/child-noun-caps';
import { FOOD_NOUNS, NO_ANIMAL_NOUNS, pickName } from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { ROW_BOX_NOUNS } from './word-problem-noun-pools';

/** A story holds 21–40 things, the most a child carries of the small ones. */
const MOST = 40;
const PLATE_MAX = 10;
const SHARE_NOUNS = nounsWithinCap(NO_ANIMAL_NOUNS, MOST);
const PACK_NOUNS = nounsWithinCap(ROW_BOX_NOUNS, MOST);

/** M2: a second situation — the same share, onto plates instead of among friends. */
const DIV_SHARE_FORMS: readonly FormOption<'share' | 'plates'>[] = [
  { form: 'share', minTier: 1 },
  { form: 'plates', minTier: 1 },
];

/** One step: share a items equally among b friends, or lay them out on b plates. */
function divShare(rng: Rng, tier: SkillTier) {
  const form = pickForm(rng, tier, DIV_SHARE_FORMS);
  const plates = form === 'plates';
  // 21–40 cakes or fruit are more than a child carries, so Mum lays the food out.
  const name = plates ? 'o:mother' : pickName(rng);
  const item = pick(rng, plates ? FOOD_NOUNS : SHARE_NOUNS);
  const story = (a: number, b: number) =>
    ref(plates ? 'wpDivPlates' : 'wpDivShare', { name, item, a, b });
  const ask = plates ? ref('askEachPlate', { item }) : ref('askEach', { item });
  for (let t = 0; t < 500; t++) {
    const b = randInt(rng, 2, 9);
    const q = randInt(rng, 2, Math.min(plates ? PLATE_MAX : MOST, Math.floor(MOST / b)));
    const a = q * b;
    if (a < 21) continue;
    return arithmeticItem('div-2d-1d-wp', tier, story(a, b), [numberStep(ask, q)]);
  }
  return arithmeticItem('div-2d-1d-wp', tier, story(36, 4), [numberStep(ask, 9)]);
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
  const item = pick(rng, PACK_NOUNS);
  const storyKey = form === 'groups' ? 'wpDivGroups' : 'wpDivBoxes';
  const askOne = form === 'groups' ? ref('askGroups') : ref('askBoxes');
  const askFull = form === 'groups' ? ref('askFullGroups') : ref('askFullBoxes');
  for (let t = 0; t < 500; t++) {
    const b = randInt(rng, 2, 9);
    const q = randInt(rng, 2, Math.floor(MOST / b));
    const r = randInt(rng, 1, b - 1);
    const a = q * b + r;
    if (a < 21 || a > MOST) continue;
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
