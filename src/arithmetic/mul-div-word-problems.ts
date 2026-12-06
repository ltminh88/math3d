// Word problems (phase 10): 1–2 steps, reused contexts, random names and objects.
// 2-digit WPs (B23, B26) stay one step; 3-digit mul WPs (B36) add a two-step form
// (multiply, then use some up); div WPs ask "cần ít nhất bao nhiêu hộp?" and round
// up when there is a remainder.
// Big-number contexts (le, 22/11): counts in the hundreds belong to a warehouse, a
// library or a school — never to one child's marbles or sweets. The 2-digit forms
// keep the personal nouns.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { FOOD_NOUNS, pickName, pickNoun } from '../reasoning/reasoning-distractors';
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

/** Collective owners for the T3 word problem (R326): a class owns the boxes,
 * so the two-carry pair fits — a named child never owns more than 40 things.
 * T1 keeps no carry (ones < 10), T2 keeps one carry (ones 10–19); T3 keeps
 * two carries (ones ≥ 20) like the bare mul-2d-1d T3. */
const MUL_WP_CLASSES = ['Lớp 3A', 'Lớp 3B', 'Lớp 3C'] as const;

/** One step: n boxes with the same count in each. T1/T2 totals are capped at
 * 40 (a named child's things, R325); T3 belongs to a class (R326) and may
 * reach 99, the skill cap. The pair is drawn for the word problem instead of
 * reusing pickMulPair's ≤ 99 range, so the tier's carry rule stays exact. */
/** M2: a second situation — the same items lined up in rows instead of boxes. */
const MUL_WP_FORMS: readonly FormOption<'groups' | 'rows'>[] = [
  { form: 'groups', minTier: 1 },
  { form: 'rows', minTier: 1 },
];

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
const mulWp3d: ReasoningGenerator = (rng, tier) => {
  const twoStepAt = tier === 1 ? false : tier === 2 ? rng() < 0.5 : rng() < 0.7;
  return twoStepAt ? mulThenSub(rng, tier, tier === 2) : mulTimes(rng, tier);
};

/** One step: share a items equally among b friends. */
/** M2: a second situation — the same share, onto plates instead of among friends. */
const DIV_SHARE_FORMS: readonly FormOption<'share' | 'plates'>[] = [
  { form: 'share', minTier: 1 },
  { form: 'plates', minTier: 1 },
];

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

/** One or two steps: a items, b per box. T2 asks "cần ít nhất bao nhiêu hộp?"
 *  (round up). T3 asks three steps in order — full boxes, leftover, boxes needed
 *  to hold them all — because the leftover only makes sense once the full boxes
 *  are counted. */
/** M2: a second situation — the same packing, into groups instead of boxes. */
const DIV_BOXES_FORMS: readonly FormOption<'boxes' | 'groups'>[] = [
  { form: 'boxes', minTier: 1 },
  { form: 'groups', minTier: 1 },
];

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
