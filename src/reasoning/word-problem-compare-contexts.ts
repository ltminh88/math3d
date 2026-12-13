// Story contexts of the two compare skills (times as many / how many more): the same
// big/small pair in a basket and three more settings. These frames name their own
// container in the ask prompts too, so each context carries its ask keys.
import { NO_ANIMAL_NOUNS } from './reasoning-distractors';
import type { WpContext } from './word-problem-contexts';

export interface CompareContext extends WpContext {
  /** Ask prompts for this frame's container ("gấp mấy lần" / "hơn bao nhiêu"). */
  readonly askTimes: string;
  readonly askMore: string;
}

/** Shared by both compare skills: the same big/small pair in three more settings. */
export const COMPARE_CONTEXTS: readonly CompareContext[] = [
  {
    key: 'wpCompareCrates',
    nouns: ['i:apple', 'i:orange', 'i:ball'],
    lesson: 'T1 B39',
    askTimes: 'askTimesCrate',
    askMore: 'askMoreCrate',
  },
  {
    key: 'wpCompareClasses',
    nouns: ['i:book', 'i:notebook', 'i:pencil'],
    lesson: 'T1 B39',
    askTimes: 'askTimesClass',
    askMore: 'askMoreClass',
  },
  {
    key: 'wpCompareGardens',
    nouns: ['i:apple', 'i:orange', 'i:flower'],
    lesson: 'T1 B39',
    askTimes: 'askTimesGarden',
    askMore: 'askMoreGarden',
  },
  {
    key: 'wpCompareStalls',
    nouns: ['i:banana', 'i:mango', 'i:cake'],
    lesson: 'T1 B39',
    askTimes: 'askTimesStall',
    askMore: 'askMoreStall',
  },
  {
    key: 'wpCompareGiftBoxes',
    nouns: ['i:ball', 'i:marble', 'i:candy'],
    lesson: 'T1 B39',
    askTimes: 'askTimesGiftBox',
    askMore: 'askMoreGiftBox',
  },
  {
    key: 'wpCompareDesks',
    nouns: ['i:pencil', 'i:eraser', 'i:notebook'],
    lesson: 'T1 B39',
    askTimes: 'askTimesDesk',
    askMore: 'askMoreDesk',
  },
  {
    key: 'wpCompareBaskets',
    nouns: ['i:apple', 'i:banana', 'i:mango'],
    lesson: 'T1 B39',
    askTimes: 'askTimesBasket',
    askMore: 'askMoreBasket',
  },
  {
    key: 'wpCompareShops',
    nouns: ['i:pencil', 'i:notebook', 'i:eraser'],
    lesson: 'T1 B39',
    askTimes: 'askTimesShop',
    askMore: 'askMoreShop',
  },
];

const BASKETS: CompareContext = {
  key: '',
  nouns: NO_ANIMAL_NOUNS,
  lesson: 'T1 B39',
  askTimes: 'askTimes',
  askMore: 'askMore',
};

export const WP_TIMES_COMPARE: readonly CompareContext[] = [
  { ...BASKETS, key: 'wpTimesCompare' },
  ...COMPARE_CONTEXTS,
];

export const WP_DIFFERENCE_COMPARE: readonly CompareContext[] = [
  { ...BASKETS, key: 'wpDifferenceCompare' },
  ...COMPARE_CONTEXTS,
];
