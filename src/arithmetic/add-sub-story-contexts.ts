// Owner-range table (PR B, M379 + R492 edits): the owner follows the largest
// number in the story. A named child holds at most 40 things; above that a
// collective owns the story, each with the nouns that fit it and the verbs it
// speaks — a class hands out, a library lends, a warehouse ships out, a
// factory produces, a garden harvests. "Nhà" only holds rice by the kg
// (41–100 kg); fruit up to 200 belongs to the home garden. "Chợ" is gone: a
// market is not a holder — a fruit shop takes its place (201–5 000). The
// owner resolves per language ("o:library" → "Thư viện" / "The library"),
// so the English story never prints a Vietnamese owner name.
import { pick, type Rng } from '../learning/seeded-rng';

export interface OwnerContext {
  /** 'o:' ref, sentence start ("Trường có…"). */
  readonly name: string;
  /** 'o:' ref, mid-sentence ("Hỏi trường có…"). */
  readonly nameMid: string;
  /** 'o:' refs for the compare frame ("Trường A" / "Trường B"). */
  readonly nameA: string;
  readonly nameB: string;
  /** Nouns that fit the owner, as `i:` params. */
  readonly items: readonly string[];
  /** Largest-number range this owner may own, inclusive. */
  readonly min: number;
  readonly max: number;
  /** Story keys for giving some away: one step / two steps / start unknown. */
  readonly give: string;
  readonly giveTwoStep: string;
  readonly giveStart: string;
  /** Story keys for gaining more (default: buy). A garden harvests, a factory produces. */
  readonly add?: string;
  readonly addTwoStep?: string;
  readonly addStart?: string;
  /** Step-1 question keys for the two-step stories (default: buy). */
  readonly askAfterAdd?: string;
  readonly askAfterFirstAdd?: string;
  /** False when the owner never buys (a bar model always buys more). */
  readonly buys: boolean;
}

const HANDOUT = {
  give: 'wpSubGiveHandout',
  giveTwoStep: 'wpTwoStepLeftHandout',
  giveStart: 'wpStartUnknownSubHandout',
} as const;
const LEND = {
  give: 'wpSubGiveLend',
  giveTwoStep: 'wpTwoStepLeftLend',
  giveStart: 'wpStartUnknownSubLend',
} as const;
const SELL = {
  give: 'wpSubGiveSell',
  giveTwoStep: 'wpTwoStepLeftSell',
  giveStart: 'wpStartUnknownSubSell',
} as const;
const SHIP = {
  give: 'wpSubGiveOut',
  giveTwoStep: 'wpTwoStepLeftOut',
  giveStart: 'wpStartUnknownSubOut',
} as const;
const GIVE = {
  give: 'wpSubGive',
  giveTwoStep: 'wpTwoStepLeft',
  giveStart: 'wpStartUnknownSub',
} as const;

const CLASS_ITEMS = ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'] as const;

/** The fourteen collective owners, by largest-number range. */
export const OWNER_CONTEXTS: readonly OwnerContext[] = [
  {
    name: 'o:class_a', nameMid: 'o:class_a_mid', nameA: 'o:class_a', nameB: 'o:class_b',
    items: CLASS_ITEMS, min: 41, max: 200, ...HANDOUT, buys: true,
  },
  {
    name: 'o:class_b', nameMid: 'o:class_b_mid', nameA: 'o:class_b', nameB: 'o:class_c',
    items: CLASS_ITEMS, min: 41, max: 200, ...HANDOUT, buys: true,
  },
  {
    name: 'o:class_c', nameMid: 'o:class_c_mid', nameA: 'o:class_c', nameB: 'o:class_a',
    items: CLASS_ITEMS, min: 41, max: 200, ...HANDOUT, buys: true,
  },
  {
    name: 'o:home', nameMid: 'o:home_mid', nameA: 'o:home_a', nameB: 'o:home_b',
    items: ['i:riceKg'], min: 41, max: 100, ...GIVE, buys: true,
  },
  {
    name: 'o:garden', nameMid: 'o:garden_mid', nameA: 'o:garden_a', nameB: 'o:garden_b',
    items: ['i:apple', 'i:orange', 'i:mango', 'i:banana'], min: 41, max: 200,
    ...GIVE, giveTwoStep: 'wpTwoStepLeftHarvest',
    add: 'wpAddHaveHarvest', addTwoStep: 'wpTwoStepAddHarvest',
    addStart: 'wpStartUnknownAddHarvest',
    askAfterAdd: 'askAfterHarvest', askAfterFirstAdd: 'askAfterFirstHarvest', buys: false,
  },
  {
    name: 'o:school', nameMid: 'o:school_mid', nameA: 'o:school_a', nameB: 'o:school_b',
    items: ['i:book', 'i:notebook', 'i:pen', 'i:chair', 'i:chalkBox'], min: 201, max: 5000,
    ...HANDOUT, buys: true,
  },
  {
    name: 'o:library', nameMid: 'o:library_mid', nameA: 'o:library_a', nameB: 'o:library_b',
    items: ['i:book', 'i:story', 'i:notebook'], min: 201, max: 10000,
    ...LEND, buys: true,
  },
  {
    name: 'o:bookshop', nameMid: 'o:bookshop_mid', nameA: 'o:bookshop_a', nameB: 'o:bookshop_b',
    items: ['i:book', 'i:notebook', 'i:pen', 'i:eraser'], min: 201, max: 10000,
    ...SELL, buys: true,
  },
  {
    name: 'o:fruit_shop', nameMid: 'o:fruit_shop_mid', nameA: 'o:fruit_shop_a',
    nameB: 'o:fruit_shop_b',
    items: ['i:banana', 'i:mango', 'i:orange', 'i:cake'], min: 201, max: 5000,
    ...SELL, buys: true,
  },
  {
    name: 'o:supermarket', nameMid: 'o:supermarket_mid', nameA: 'o:supermarket_a',
    nameB: 'o:supermarket_b',
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'], min: 5001, max: 50000,
    ...SELL, buys: true,
  },
  {
    name: 'o:warehouse', nameMid: 'o:warehouse_mid', nameA: 'o:warehouse_a',
    nameB: 'o:warehouse_b',
    items: ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'], min: 1000, max: 100000,
    ...SHIP, buys: true,
  },
  {
    name: 'o:fruit_depot', nameMid: 'o:fruit_depot_mid', nameA: 'o:fruit_depot_a',
    nameB: 'o:fruit_depot_b',
    items: ['i:mango', 'i:orange', 'i:apple'], min: 1000, max: 100000,
    ...SELL, buys: true,
  },
  {
    name: 'o:farm', nameMid: 'o:farm_mid', nameA: 'o:farm_a', nameB: 'o:farm_b',
    items: ['i:mango', 'i:orange', 'i:apple', 'i:chicken', 'i:fish'], min: 1000, max: 100000,
    ...SELL, buys: true,
  },
  {
    name: 'o:factory', nameMid: 'o:factory_mid', nameA: 'o:factory_a', nameB: 'o:factory_b',
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'], min: 1000, max: 100000,
    ...SHIP, giveTwoStep: 'wpTwoStepLeftProduce',
    add: 'wpAddHaveProduce', addTwoStep: 'wpTwoStepAddProduce',
    addStart: 'wpStartUnknownAddProduce',
    askAfterAdd: 'askAfterProduce', askAfterFirstAdd: 'askAfterFirstProduce', buys: false,
  },
];

/** The owner for the largest number in a story, or null for a named child
 *  (at most 40 things — no draw, so small stories keep the draws they had).
 *  `buysOnly` keeps only owners that buy (a bar model always buys more). */
export function pickOwner(rng: Rng, max: number, buysOnly = false): OwnerContext | null {
  if (max <= 40) return null;
  const fitting = OWNER_CONTEXTS.filter(
    (c) => max >= c.min && max <= c.max && (!buysOnly || c.buys),
  );
  if (fitting.length === 0) throw new Error(`no owner for ${max}`);
  return pick(rng, fitting);
}
