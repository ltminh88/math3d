// The owner of an add/sub story follows the largest number in it. A named
// child holds at most 40 things; above that a collective owns the story, each
// with the nouns that fit it and the verbs it speaks — a class hands out, a
// library lends, a warehouse ships out, a factory produces, a farm harvests
// and sells. A family only holds rice by the kg (41–100 kg) and uses it up;
// fruit up to 200 is what a family with a garden picks and sells. The owner
// resolves per language ("o:library" → "Thư viện" / "The library"), so the
// English story never prints a Vietnamese owner name.

export interface OwnerContext {
  /** 'o:' ref, sentence start ("Trường có…"). */
  readonly name: string;
  /** 'o:' ref, mid-sentence ("Hỏi trường có…"). */
  readonly nameMid: string;
  /** 'o:' refs for the compare frame, sentence start ("Trường A" / "Trường B")
   *  and mid-sentence ("trường A" / "trường B"). Only an owner that compares
   *  has strings for them. */
  readonly nameA: string;
  readonly nameB: string;
  readonly nameAMid: string;
  readonly nameBMid: string;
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
  /** False when there is no second owner of its kind to compare against. */
  readonly compares: boolean;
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
const USE: Verbs = {
  give: 'wpSubGiveUse',
  giveTwoStep: 'wpTwoStepLeftUse',
  giveStart: 'wpStartUnknownSubUse',
};
/** What grows is harvested, never bought. */
const HARVEST: Partial<OwnerContext> = {
  giveTwoStep: 'wpTwoStepLeftHarvest',
  add: 'wpAddHaveHarvest',
  addTwoStep: 'wpTwoStepAddHarvest',
  addStart: 'wpStartUnknownAddHarvest',
  askAfterAdd: 'askAfterHarvest',
  askAfterFirstAdd: 'askAfterFirstHarvest',
  buys: false,
};

const CLASS_ITEMS = ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'] as const;

/** One owner row. The sentence forms derive from the name (`o:school` →
 *  `o:school_mid`, `o:school_a`, `o:school_a_mid`, …); a class compares
 *  against the next class, so it names its own A/B forms. */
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
  nameAMid: `${name}_a_mid`,
  nameBMid: `${name}_b_mid`,
  items,
  min,
  max,
  ...verbs,
  buys: true,
  compares: true,
  ...extra,
});

const classOwner = (self: string, next: string): OwnerContext =>
  owner(`o:class_${self}`, CLASS_ITEMS, 41, 200, HANDOUT, {
    nameA: `o:class_${self}`,
    nameB: `o:class_${next}`,
    nameAMid: `o:class_${self}_mid`,
    nameBMid: `o:class_${next}_mid`,
  });

/** The fourteen collective owners, by largest-number range. */
export const OWNER_CONTEXTS: readonly OwnerContext[] = [
  classOwner('a', 'b'),
  classOwner('b', 'c'),
  classOwner('c', 'a'),
  owner('o:home', ['i:riceKg'], 41, 100, USE, { compares: false }),
  owner('o:garden', ['i:apple', 'i:orange', 'i:mango', 'i:banana'], 41, 200, SELL, {
    ...HARVEST,
    compares: false,
  }),
  owner('o:school', ['i:book', 'i:notebook', 'i:pen'], 201, 5000, HANDOUT),
  owner('o:library', ['i:book', 'i:story'], 201, 10000, LEND),
  owner('o:bookshop', ['i:book', 'i:notebook', 'i:pen', 'i:eraser'], 201, 10000, SELL),
  owner('o:fruit_shop', ['i:banana', 'i:mango', 'i:orange', 'i:apple'], 201, 5000, SELL),
  owner('o:supermarket', ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'], 5001, 50000, SELL),
  owner('o:warehouse', ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'], 1000, 100000, SHIP),
  owner('o:fruit_depot', ['i:mango', 'i:orange', 'i:apple'], 1000, 100000, SELL),
  owner('o:farm', ['i:mango', 'i:orange', 'i:apple'], 1000, 100000, SELL, HARVEST),
  owner('o:factory', ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'], 1000, 100000, SHIP, {
    giveTwoStep: 'wpTwoStepLeftProduce',
    add: 'wpAddHaveProduce',
    addTwoStep: 'wpTwoStepAddProduce',
    addStart: 'wpStartUnknownAddProduce',
    askAfterAdd: 'askAfterProduce',
    askAfterFirstAdd: 'askAfterFirstProduce',
    buys: false,
  }),
];
