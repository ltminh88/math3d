// Second situations for the M6 numbers/rounding skills (question-variety M6): each
// of the 8 shapes gains one new form at all 3 tiers, with the same numbers, steps
// and answers as the legacy item — only the story changes. The three compare
// stories live in m6-numbers-compare-forms.ts; the sequence and order skills reuse
// the legacy item and swap only the story key, so their scenes and traps stay
// scenes and traps stay exactly as drawn; the neighbours form draws its own
// numbers (its tier-2 pool is widened — see below); round-which-place reuses the
// legacy scan and names the child doing the rounding; expand asks the reverse
// question (\"which number is this sum?\"). The direct skills pick legacy/story
// 50/50 (HALF, the M3 pattern); the three large-number skills add one row to
// LARGE_NUMBER_FORMS (see large-number-forms.ts).
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import { numberStep, pickName, ref } from '../reasoning/reasoning-distractors';
import { numCompare1000 } from './compare-generators';
import { compareBooksForm } from './m6-numbers-compare-forms';
import { numNeighbors1000, numSequence1000 } from './neighbour-sequence-1000-generators';
import type { NumberGenerator } from './number-item-for-skill';
import { expandedSumText, numberItem } from './numbers-distractors';
import { numOrder100000 } from './order-generators';
import { kindFor, pickNumber } from './place-value-generators';
import { roundWhichPlace } from './rounding-generators';

type StoryForm = 'legacy' | 'story';

/** Legacy/story 50/50 (the M3 pattern). */
const HALF = (minTier: SkillTier): readonly FormOption<StoryForm>[] => [
  { form: 'legacy', minTier: 1 },
  { form: 'story', minTier },
];

const asStory = (rng: Rng, tier: SkillTier) => pickForm(rng, tier, HALF(1)) === 'story';

/** The same item with only the story key swapped (params are shared). */
const withStory = (item: PracticeItem, key: string): PracticeItem => ({
  ...item,
  story: ref(key, item.story.params),
});

/** A story param that must be a number (the legacy item always sets it). */
const numParam = (item: PracticeItem, k: string): number => {
  const v = item.story.params?.[k];
  if (typeof v !== 'number') throw new Error(`m6: story param ${k} is not a number`);
  return v;
};

export const numCompare1000Forms: NumberGenerator = (rng, tier) => {
  if (!asStory(rng, tier)) return numCompare1000(rng, tier);
  return compareBooksForm(rng, tier);
};

/** Exam numbers: students sitting next to each other have consecutive numbers. */
const SEQUENCE_KEYS: Readonly<Record<string, string>> = {
  sequence: 'sequenceHouses',
  sequenceTwoGaps: 'sequenceHousesTwoGaps',
};

export const numSequence1000Forms: NumberGenerator = (rng, tier) => {
  const item = numSequence1000(rng, tier);
  if (!asStory(rng, tier)) return item;
  const key = SEQUENCE_KEYS[item.story.key];
  return key ? withStory(item, key) : item;
};

/** The reverse question: this sum is which number? */
export const expandReverseForm: NumberGenerator = (rng, tier) => {
  const n = pickNumber(rng, 5, kindFor(tier));
  return numberItem('num-expand-100000', tier, ref('expandReverse', { sum: expandedSumText(n) }), [
    numberStep(ref('askWrite'), n),
  ]);
};

/** A named child rounds a number: which place did they round to? */
export const roundWhichPlaceForms: NumberGenerator = (rng, tier) => {
  const item = roundWhichPlace(rng, tier);
  if (!asStory(rng, tier)) return item;
  return {
    ...item,
    story: ref('roundWhichPlaceName', {
      name: pickName(rng),
      n: numParam(item, 'n'),
      r: numParam(item, 'r'),
    }),
  };
};

/** Ward populations, ordered: the list is the wards' populations. */
const ORDER_KEYS: Readonly<Record<string, string>> = {
  orderAsc: 'orderPopAsc',
  orderDesc: 'orderPopDesc',
  maxMin: 'orderPopMaxMin',
  makeMaxMin: 'orderPopDigits',
};

export const numOrder100000Forms: NumberGenerator = (rng, tier) => {
  const item = numOrder100000(rng, tier);
  if (!asStory(rng, tier)) return item;
  const key = ORDER_KEYS[item.story.key];
  return key ? withStory(item, key) : item;
};

/** Book pages: the page before and after the open page, or three pages in a row.
 * Tier 2 draws any 3-digit page: the legacy tier-2 pool is only the 27 numbers
 * that cross a hundred, so 27 x 2 forms = 54 distinct, under the 60 floor. The
 * hundred-crossing trap stays in the legacy form (half the draws). */
const neighborsPageForm: NumberGenerator = (rng, tier) => {
  const skillId = 'num-neighbors-1000';
  if (tier === 1) {
    const twoDigit = rng() < 0.4;
    const n = twoDigit
      ? randInt(rng, 1, 9) * 10 + randInt(rng, 2, 8)
      : randInt(rng, 1, 9) * 100 + randInt(rng, 0, 9) * 10 + randInt(rng, 2, 8);
    return numberItem(skillId, 1, ref('neighborsPage', { n }), [
      numberStep(ref('askPrevPage'), n - 1),
      numberStep(ref('askNextPage'), n + 1),
    ]);
  }
  if (tier === 2) {
    const n = randInt(rng, 100, 999);
    return numberItem(skillId, 2, ref('neighborsPage', { n }), [
      numberStep(ref('askPrevPage'), n - 1),
      numberStep(ref('askNextPage'), n + 1),
    ]);
  }
  const s = pick(rng, [1, -1] as const);
  const a = s === 1 ? (rng() < 0.15 ? 998 : randInt(rng, 100, 997)) : randInt(rng, 3, 1000);
  return numberItem(skillId, 3, ref('neighborsPageTrio', { a, b: a + s }), [
    numberStep(ref('askMissingPage'), a + 2 * s),
  ]);
};

export const numNeighbors1000Forms: NumberGenerator = (rng, tier) => {
  if (!asStory(rng, tier)) return numNeighbors1000(rng, tier);
  return neighborsPageForm(rng, tier);
};
