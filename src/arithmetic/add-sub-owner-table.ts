// Owner-range table (PR B, M379 + R492 edits): the owner follows the largest
// number in the story. A named child holds at most 40 things; above that a
// collective owns the story, each with the nouns that fit it and the verbs it
// speaks — a class hands out, a library lends, a warehouse ships out, a
// factory produces, a garden harvests. "Nhà" only holds rice by the kg
// (41–100 kg); fruit up to 200 belongs to the home garden. "Chợ" is gone: a
// market is not a holder — a fruit shop takes its place (201–5 000). The
// owner resolves per language ("o:library" → "Thư viện" / "The library"),
// so the English story never prints a Vietnamese owner name.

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

type Verbs = Pick<OwnerContext, 'give' | 'giveTwoStep' | 'giveStart'>;

const HANDOUT: Verbs = {
  give: 'wpSubGiveHandout',
  giveTwoStep: 'wpTwoStepLeftHandout',
  giveStart: 'wpStartUnknownSubHandout',
};
const LEND: Verbs = {
  give: 'wpSubGiveLend',
  giveTwoStep: 'wpTwoStepLeftLend',
  giveStart: 'wpStartUnknownSubLend',
};
const SELL: Verbs = {
  give: 'wpSubGiveSell',
  giveTwoStep: 'wpTwoStepLeftSell',
  giveStart: 'wpStartUnknownSubSell',
};
const SHIP: Verbs = {
  give: 'wpSubGiveOut',
  giveTwoStep: 'wpTwoStepLeftOut',
  giveStart: 'wpStartUnknownSubOut',
};
const GIVE: Verbs = {
  give: 'wpSubGive',
  giveTwoStep: 'wpTwoStepLeft',
  giveStart: 'wpStartUnknownSub',
};

const CLASS_ITEMS = ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'] as const;

/** One owner row. The sentence forms derive from the name (`o:school` →
 *  `o:school_mid`, `o:school_a`, `o:school_b`); a class compares against
 *  the next class, so it names its own A/B forms. */
const owner = (
  name: string,
  items: readonly string[],
  min: number,
  max: number,
  verbs: Verbs,
  extra?: Partial<OwnerContext>,
): OwnerContext => ({
  name,
  nameMid: `${name}_mid`,
  nameA: `${name}_a`,
  nameB: `${name}_b`,
  items,
  min,
  max,
  ...verbs,
  buys: true,
  ...extra,
});

/** The fourteen collective owners, by largest-number range. */
export const OWNER_CONTEXTS: readonly OwnerContext[] = [
  owner('o:class_a', CLASS_ITEMS, 41, 200, HANDOUT, { nameA: 'o:class_a', nameB: 'o:class_b' }),
  owner('o:class_b', CLASS_ITEMS, 41, 200, HANDOUT, { nameA: 'o:class_b', nameB: 'o:class_c' }),
  owner('o:class_c', CLASS_ITEMS, 41, 200, HANDOUT, { nameA: 'o:class_c', nameB: 'o:class_a' }),
  owner('o:home', ['i:riceKg'], 41, 100, GIVE),
  owner('o:garden', ['i:apple', 'i:orange', 'i:mango', 'i:banana'], 41, 200, GIVE, {
    giveTwoStep: 'wpTwoStepLeftHarvest',
    add: 'wpAddHaveHarvest',
    addTwoStep: 'wpTwoStepAddHarvest',
    addStart: 'wpStartUnknownAddHarvest',
    askAfterAdd: 'askAfterHarvest',
    askAfterFirstAdd: 'askAfterFirstHarvest',
    buys: false,
  }),
  owner(
    'o:school',
    ['i:book', 'i:notebook', 'i:pen', 'i:chair', 'i:chalkBox'],
    201,
    5000,
    HANDOUT,
  ),
  owner('o:library', ['i:book', 'i:story', 'i:notebook'], 201, 10000, LEND),
  owner('o:bookshop', ['i:book', 'i:notebook', 'i:pen', 'i:eraser'], 201, 10000, SELL),
  owner('o:fruit_shop', ['i:banana', 'i:mango', 'i:orange', 'i:cake'], 201, 5000, SELL),
  owner(
    'o:supermarket',
    ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'],
    5001,
    50000,
    SELL,
  ),
  owner(
    'o:warehouse',
    ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'],
    1000,
    100000,
    SHIP,
  ),
  owner('o:fruit_depot', ['i:mango', 'i:orange', 'i:apple'], 1000, 100000, SELL),
  owner('o:farm', ['i:mango', 'i:orange', 'i:apple', 'i:chicken', 'i:fish'], 1000, 100000, SELL),
  owner(
    'o:factory',
    ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'],
    1000,
    100000,
    SHIP,
    {
      giveTwoStep: 'wpTwoStepLeftProduce',
      add: 'wpAddHaveProduce',
      addTwoStep: 'wpTwoStepAddProduce',
      addStart: 'wpStartUnknownAddProduce',
      askAfterAdd: 'askAfterProduce',
      askAfterFirstAdd: 'askAfterFirstProduce',
      buys: false,
    },
  ),
];
