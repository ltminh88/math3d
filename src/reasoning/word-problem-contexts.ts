// Story contexts for the word-problem skills (phase 02). A context is one visible sentence
// frame plus the nouns that fit it — packs of pencils, rows of chairs, boxes of cakes,
// teams carrying stones, the book's own settings (SGK Toán 3 KNTT B24–B28, B39). The
// generator draws the context by the seeded rng, so the same seed still reproduces the
// same item. `lesson` is the SGK lesson the context follows, in the catalog's format.
// The step prompts are shared across a skill's contexts, except the compare frames,
// which name their own container in the ask prompts too.
import { BOX_NOUNS } from './div-rem-contexts';
import { NO_ANIMAL_NOUNS } from './reasoning-distractors';
import { WP_DIFFERENCE_COMPARE, WP_TIMES_COMPARE } from './word-problem-compare-contexts';

export {
  COMPARE_CONTEXTS,
  type CompareContext,
  WP_DIFFERENCE_COMPARE,
  WP_TIMES_COMPARE,
} from './word-problem-compare-contexts';

export interface WpContext {
  readonly key: string;
  /** Nouns that fit the frame, as `i:` params. */
  readonly nouns: readonly string[];
  readonly lesson: string;
  /** The frame names a single child (e.g. "Bạn Mai xếp …"), so the story carries a `who`. */
  readonly who?: true;
  /** The last question when the shared one does not fit the frame (chairs are set out, not
   *  owned; packed things are counted as packed). */
  readonly askLast?: string;
  /** The first question when the shared "có bao nhiêu" does not fit the frame (chairs
   *  are set out, packed things are counted as packed). */
  readonly askFirst?: string;
  /** A picking frame ("hái được"): a child picks more big fruit than it carries around. */
  readonly harvest?: true;
}

export interface UnitContext extends WpContext {
  /** The fewest things in one box of the frame (a storeroom box of 2 sweets is not real). */
  readonly minUnit?: number;
  /** The same frame with crates, for 30 or more big fruit to a box. */
  readonly crateKey?: string;
}

export interface MoreLessContext extends WpContext {
  readonly more: boolean;
}

/** What a child really uses up: the only things a story says a child has used
 *  (an eraser lasts for months). */
const USED_UP_NOUNS = ['i:notebook', 'i:pencil', 'i:crayon', 'i:colouredPaper'] as const;

export const WP_TIMES_THEN_ADD: readonly WpContext[] = [
  { key: 'wpTimesThenAdd', nouns: NO_ANIMAL_NOUNS, lesson: 'T1 B24, B28' },
  {
    key: 'wpTimesThenAddChairs',
    nouns: ['i:chair'],
    lesson: 'T1 B24',
    askFirst: 'askOtherChairs',
    askLast: 'askBothChairs',
  },
  { key: 'wpTimesThenAddCakes', nouns: ['i:cake'], lesson: 'T1 B24' },
  {
    key: 'wpTimesThenAddHarvest',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B24',
    harvest: true,
  },
];

export const WP_DIVIDE_THEN_ADD: readonly WpContext[] = [
  { key: 'wpDivideThenAdd', nouns: NO_ANIMAL_NOUNS, lesson: 'T1 B27, B28' },
  {
    key: 'wpDivideThenAddHarvest',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B27',
    harvest: true,
  },
  { key: 'wpDivideThenAddMake', nouns: ['i:cake'], lesson: 'T1 B27' },
  {
    key: 'wpDivideThenAddPack',
    nouns: ['i:pencil', 'i:notebook'],
    lesson: 'T1 B27',
    askFirst: 'askOtherPacked',
    askLast: 'askBothPacked',
  },
];

/** R8: the same a·n as wp-times-then-add, but B uses a (as many as A has): a·n − a. */
export const WP_TIMES_THEN_SUB: readonly WpContext[] = [
  { key: 'wpTimesThenSub', nouns: USED_UP_NOUNS, lesson: 'T1 B24, B28' },
  {
    key: 'wpTimesThenSubChairs',
    nouns: ['i:chair'],
    lesson: 'T1 B24',
    askFirst: 'askOtherChairs',
    askLast: 'askLeftOverChairs',
  },
  { key: 'wpTimesThenSubCakes', nouns: ['i:cake'], lesson: 'T1 B24' },
  {
    key: 'wpTimesThenSubHarvest',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B24',
    harvest: true,
  },
];

/** R8: the same a + a:n as wp-divide-then-add, but A uses as many as B has: a − a:n. */
export const WP_DIVIDE_THEN_SUB: readonly WpContext[] = [
  { key: 'wpDivideThenSub', nouns: USED_UP_NOUNS, lesson: 'T1 B27, B28' },
  {
    key: 'wpDivideThenSubHarvest',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B27',
    harvest: true,
  },
  { key: 'wpDivideThenSubMake', nouns: ['i:cake'], lesson: 'T1 B27' },
  {
    key: 'wpDivideThenSubPack',
    nouns: ['i:pencil', 'i:notebook'],
    lesson: 'T1 B27',
    askFirst: 'askOtherPacked',
  },
];

export const WP_MORE_LESS_THEN_TOTAL: readonly MoreLessContext[] = [
  { key: 'wpMoreThenTotal', nouns: NO_ANIMAL_NOUNS, lesson: 'T1 B28', more: true },
  { key: 'wpLessThenTotal', nouns: NO_ANIMAL_NOUNS, lesson: 'T1 B28', more: false },
  {
    key: 'wpMoreThenTotalHarvest',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B28',
    more: true,
    harvest: true,
  },
  {
    key: 'wpLessThenTotalHarvest',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B28',
    more: false,
    harvest: true,
  },
  { key: 'wpMoreThenTotalMake', nouns: ['i:cake'], lesson: 'T1 B28', more: true },
  { key: 'wpLessThenTotalMake', nouns: ['i:cake'], lesson: 'T1 B28', more: false },
];

/** Every story here packs the things into equal boxes, so each context names only things
 *  that fit a box (no live animals, flowers or loose books). */
export const WP_UNIT_THEN_TIMES: readonly UnitContext[] = [
  { key: 'wpUnitThenTimes', nouns: BOX_NOUNS, lesson: 'T1 B28' },
  {
    key: 'wpUnitThenTimesPack',
    nouns: ['i:pencil', 'i:notebook', 'i:cake'],
    lesson: 'T1 B28',
    who: true,
  },
  {
    key: 'wpUnitThenTimesShop',
    nouns: BOX_NOUNS,
    lesson: 'T1 B28',
    minUnit: 5,
    crateKey: 'wpUnitThenTimesShopCrates',
  },
  {
    key: 'wpUnitThenTimesStore',
    nouns: BOX_NOUNS,
    lesson: 'T1 B28',
    minUnit: 10,
    crateKey: 'wpUnitThenTimesStoreCrates',
  },
];

/** Story keys per word-problem skill, for the counter and the vi/en render test. */
export const WP_CONTEXT_KEYS: Readonly<Record<string, readonly string[]>> = {
  'wp-times-then-add': WP_TIMES_THEN_ADD.map((c) => c.key),
  'wp-divide-then-add': WP_DIVIDE_THEN_ADD.map((c) => c.key),
  'wp-times-then-sub': WP_TIMES_THEN_SUB.map((c) => c.key),
  'wp-divide-then-sub': WP_DIVIDE_THEN_SUB.map((c) => c.key),
  'wp-more-less-then-total': WP_MORE_LESS_THEN_TOTAL.map((c) => c.key),
  'wp-unit-then-times': WP_UNIT_THEN_TIMES.map((c) => c.key),
  'wp-times-compare': WP_TIMES_COMPARE.map((c) => c.key),
  'wp-difference-compare': WP_DIFFERENCE_COMPARE.map((c) => c.key),
};
