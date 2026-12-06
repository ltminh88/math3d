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
import {
  FOOD_NOUNS,
  NO_ANIMAL_NOUNS,
  pickName,
  pickNoun,
} from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_99 } from './arithmetic-ranges';
import { mulWp3d } from './mul-3d-word-problems';
import { pickMulPair } from './mul-generators';

/** Re-exported for the phase-11 large word problems (mul-div-large-word-problems.ts). */
export { BIG_THEN_SUB, BIG_TIMES } from './mul-3d-word-problems';

/** Collective owners for a word problem whose total is over 40 (R326/R328 B6):
 *  a class, a shop or a library owns the boxes, so the bigger pair fits — a
 *  named child never owns more than 40 things. T1 keeps no carry (ones < 10),
 *  T2 keeps one carry (ones 10–19); T3 keeps two carries (ones ≥ 20) like the
 *  bare mul-2d-1d T3. */
export const MUL_WP_COLLECTIVES = [
  'Lớp 3A',
  'Lớp 3B',
  'Lớp 3C',
  'Cửa hàng',
  'Thư viện',
] as const;

/** M2: a second situation — the same items lined up in rows instead of boxes. */
const MUL_WP_FORMS: readonly FormOption<'groups' | 'rows'>[] = [
  { form: 'groups', minTier: 1 },
  { form: 'rows', minTier: 1 },
];

/** One step: n boxes with the same count in each. R328 B6: the old pair range
 *  is kept (pickMulPair, ≤ 99) — the ≤ 40 cap had shrunk T1 from 40 pairs to
 *  8 and T2 from 36 to 5. The owner follows the total instead: at most 40
 *  things belong to a named child, more than 40 belong to a collective. */
const mulWp2d: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, MUL_WP_FORMS);
  const [per, n] = pickMulPair(rng, RANGE_99, tier);
  const total = per * n;
  // R328 B6: a named child owns at most 40 things; a bigger total belongs
  // to a class, a shop or a library. R328 B2: rows and boxes hold no animals.
  const name = total <= 40 ? pickName(rng) : pick(rng, MUL_WP_COLLECTIVES);
  const item = pick(rng, NO_ANIMAL_NOUNS);
  const story =
    form === 'rows'
      ? ref('wpMulRows', { name, item, per, n })
      : ref('wpMulGroups', { name, item, per, n });
  return arithmeticItem('mul-2d-1d-wp', tier, story, [
    numberStep(ref('askTotal', { name, item }), total),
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
const divWp2d: ReasoningGenerator = (rng, tier) =>
  tier === 1 ? divShare(rng, tier) : divBoxes(rng, tier);

export const MUL_DIV_WP_GENERATORS: Record<string, ReasoningGenerator> = {
  'mul-2d-1d-wp': mulWp2d,
  'mul-3d-1d-wp': mulWp3d,
  'div-2d-1d-wp': divWp2d,
};
