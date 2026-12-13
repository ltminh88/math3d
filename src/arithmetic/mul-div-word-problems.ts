// Word problems (phase 10): 1–2 steps, reused contexts, random names and objects.
// 2-digit WPs (B23, B26) stay one step; the 2-digit div WPs live in
// div-2d-word-problems.ts.
// Big-number contexts (le, 22/11): counts in the hundreds belong to a warehouse, a
// library or a school — never to one child's marbles or sweets. The 2-digit forms
// keep the personal nouns.
// (R328: the 3-digit mul forms live in mul-3d-word-problems.ts now.)
import { pick } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { nounsWithinCap } from '../reasoning/child-noun-caps';
import { pickName, SCHOOL_NOUNS } from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_99 } from './arithmetic-ranges';
import { divWp2d } from './div-2d-word-problems';
import { mulWp3d } from './mul-3d-word-problems';
import { pickMulPair } from './mul-generators';
import {
  BOX_ITEM_MAX,
  CLASS_ITEM_MAX,
  itemsWithin,
  ROW_BOX_NOUNS,
} from './word-problem-noun-pools';

/** What a class keeps that goes in a box or a row: its school things, books aside. */
const CLASS_NOUNS = SCHOOL_NOUNS.filter((noun) => ROW_BOX_NOUNS.includes(noun));

export type MulWpOwnerKey = 'shop' | 'classA' | 'classB' | 'classC';

interface MulWpOwner {
  readonly ref: string;
  readonly refMid: string;
  readonly items: readonly string[];
  readonly itemMax?: Readonly<Record<string, number>>;
}

const classOwner = (letter: string): MulWpOwner => ({
  ref: `o:class_${letter}`,
  refMid: `o:class_${letter}_mid`,
  items: CLASS_NOUNS,
  itemMax: CLASS_ITEM_MAX,
});

/** Collective owners for a word problem whose total is over 40, more than a child
 *  holds: a class keeps school things, a shop sells anything a child may own. A
 *  library holds only books, which go in no box or row, so it owns none of these
 *  stories. The owner is an "o:" ref (resolved per language by the string table),
 *  with a mid-sentence form for the ask ("Hỏi cửa hàng có…"). */
export const MUL_WP_OWNERS: Readonly<Record<MulWpOwnerKey, MulWpOwner>> = {
  shop: { ref: 'o:shop', refMid: 'o:shop_mid', items: ROW_BOX_NOUNS },
  classA: classOwner('a'),
  classB: classOwner('b'),
  classC: classOwner('c'),
};
export const MUL_WP_OWNER_KEYS = Object.keys(MUL_WP_OWNERS) as MulWpOwnerKey[];
/** The owner refs ("o:shop", …) — a collective owns the item exactly when
 *  the total is over 40. */
export const MUL_WP_COLLECTIVE_REFS = MUL_WP_OWNER_KEYS.map((k) => MUL_WP_OWNERS[k].ref);
export const MUL_WP_OWNER_ITEMS: Record<string, readonly string[]> = Object.fromEntries(
  MUL_WP_OWNER_KEYS.map((k) => [MUL_WP_OWNERS[k].ref, MUL_WP_OWNERS[k].items]),
);

/** M2: a second situation — the same items lined up in rows instead of boxes. */
const MUL_WP_FORMS: readonly FormOption<'groups' | 'rows'>[] = [
  { form: 'groups', minTier: 1 },
  { form: 'rows', minTier: 1 },
];

/** One step: n boxes or rows with the same count in each. The pair keeps the
 *  full ≤ 99 range (T1 no carry in the ones, T2 one carry, T3 two): a cap of 40
 *  would leave T1 8 pairs and T2 5. The owner follows the total instead — at
 *  most 40 things belong to a named child, more to a class or a shop. */
const mulWp2d: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, MUL_WP_FORMS);
  const [per, n] = pickMulPair(rng, RANGE_99, tier);
  const total = per * n;
  const ownerKey = total <= 40 ? null : pick(rng, MUL_WP_OWNER_KEYS);
  const owner = ownerKey === null ? null : MUL_WP_OWNERS[ownerKey];
  const name = owner === null ? pickName(rng) : owner.ref;
  const nameMid = owner === null ? name : owner.refMid;
  const held =
    owner === null
      ? nounsWithinCap(ROW_BOX_NOUNS, total)
      : itemsWithin(owner.items, total, owner.itemMax);
  const item = pick(rng, form === 'groups' ? itemsWithin(held, per, BOX_ITEM_MAX) : held);
  const story =
    form === 'rows'
      ? ref('wpMulRows', { name, item, per, n })
      : ref('wpMulGroups', { name, item, per, n });
  const ask = form === 'rows' ? 'askRowsTotal' : 'askTotal';
  return arithmeticItem('mul-2d-1d-wp', tier, story, [
    numberStep(ref(ask, { name: nameMid, item }), total),
  ]);
};

export const MUL_DIV_WP_GENERATORS: Record<string, ReasoningGenerator> = {
  'mul-2d-1d-wp': mulWp2d,
  'mul-3d-1d-wp': mulWp3d,
  'div-2d-1d-wp': divWp2d,
};
