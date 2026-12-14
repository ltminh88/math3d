// Story contexts of the two compare skills (times as many / how many more): the same
// big/small pair in a basket and three more settings. These frames name their own
// container in the ask prompts too, so each context carries its ask keys.
import { CLASS_MAX, CLASS_MIN } from './reasoning-ranges';
import type { WpContext } from './word-problem-contexts';

export interface CompareContext extends WpContext {
  /** Ask prompts for this frame's container ("gấp mấy lần" / "hơn bao nhiêu"). */
  readonly askTimes: string;
  readonly askMore: string;
  /** The fewest things the smaller place holds (a shop with 2 erasers is not a shop). */
  readonly min?: number;
  /** The most things the bigger place holds (a desk does not hold 90 pencils). */
  readonly max?: number;
  /** The smaller place holds at least this many whenever the factor leaves room for it. */
  readonly fullMin?: number;
}

/** A household basket (rổ, giỏ) holds about 40 pieces of fruit; more fill a crate. */
export const BASKET_MAX = 40;

/** What goes in a basket: fruit only. */
export const BASKET_NOUNS: readonly string[] = ['i:apple', 'i:orange', 'i:banana', 'i:mango'];

/** Shared by both compare skills: the same big/small pair in three more settings. */
export const COMPARE_CONTEXTS: readonly CompareContext[] = [
  {
    key: 'wpCompareCrates',
    // Fruit only, like the basket: a crate of 90 balls is not realistic.
    nouns: ['i:apple', 'i:orange'],
    lesson: 'T1 B39',
    askTimes: 'askTimesCrate',
    askMore: 'askMoreCrate',
    min: 5,
  },
  {
    key: 'wpCompareClasses',
    nouns: ['i:book', 'i:notebook', 'i:pencil'],
    lesson: 'T1 B39',
    askTimes: 'askTimesClass',
    askMore: 'askMoreClass',
    min: CLASS_MIN,
    max: CLASS_MAX,
  },
  {
    key: 'wpCompareGardens',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B39',
    askTimes: 'askTimesGarden',
    askMore: 'askMoreGarden',
    min: 10,
  },
  {
    key: 'wpCompareStalls',
    nouns: ['i:banana', 'i:mango', 'i:cake'],
    lesson: 'T1 B39',
    askTimes: 'askTimesStall',
    askMore: 'askMoreStall',
    min: 10,
  },
  {
    key: 'wpCompareGiftBoxes',
    nouns: ['i:marble', 'i:candy'],
    lesson: 'T1 B39',
    askTimes: 'askTimesGiftBox',
    askMore: 'askMoreGiftBox',
    max: 20,
  },
  {
    key: 'wpCompareDesks',
    nouns: ['i:pencil', 'i:eraser', 'i:notebook'],
    lesson: 'T1 B39',
    askTimes: 'askTimesDesk',
    askMore: 'askMoreDesk',
    max: 20,
  },
  {
    key: 'wpCompareBaskets',
    nouns: ['i:apple', 'i:banana', 'i:mango'],
    lesson: 'T1 B39',
    askTimes: 'askTimesBasket',
    askMore: 'askMoreBasket',
    max: BASKET_MAX,
  },
  {
    key: 'wpCompareShops',
    nouns: ['i:pencil', 'i:notebook', 'i:eraser'],
    lesson: 'T1 B39',
    askTimes: 'askTimesShop',
    askMore: 'askMoreShop',
    min: 10,
    fullMin: 21,
  },
];

/** A rổ (wpTimesCompare, wpDifferenceCompare) holds fruit only, and no more than 40. */
const BASKETS: CompareContext = {
  key: '',
  nouns: BASKET_NOUNS,
  lesson: 'T1 B39',
  askTimes: 'askTimes',
  askMore: 'askMore',
  max: BASKET_MAX,
};

export const WP_TIMES_COMPARE: readonly CompareContext[] = [
  { ...BASKETS, key: 'wpTimesCompare' },
  ...COMPARE_CONTEXTS,
];

export const WP_DIFFERENCE_COMPARE: readonly CompareContext[] = [
  { ...BASKETS, key: 'wpDifferenceCompare' },
  ...COMPARE_CONTEXTS,
];
