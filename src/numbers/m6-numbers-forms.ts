// Second situations for the M6 numbers/rounding skills (question-variety M6): each
// of the 8 shapes gains one new form at all 3 tiers, with the same numbers, steps
// and answers as the legacy item — only the story changes. The three compare skills
// draw their own plain (a, b) pair per tier, mirroring the legacy tier drawing
// (T1 different leading place, T2+ the same leading place); the sequence and
// order skills reuse the legacy item and swap only the story key, so their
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
import { numNeighbors1000, numSequence1000 } from './neighbour-sequence-1000-generators';
import type { NumberGenerator } from './number-item-for-skill';
import { expandedSumText, numberItem, signChoiceStep } from './numbers-distractors';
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

/** Compare `a` and `b` with a '>' / '<' / '=' choice, under a new story key. */
const compareStoryItem = (
  skillId: string,
  tier: SkillTier,
  rng: Rng,
  key: string,
  a: number,
  b: number,
): PracticeItem =>
  numberItem(skillId, tier, ref(key, { a, b }), [signChoiceStep(rng, ref('askCompare'), a, b)]);

/** Two 3-digit numbers: T1 different hundreds, T2+ the same hundred (legacy). */
const comparePair1000 = (rng: Rng, tier: SkillTier): [number, number] => {
  if (tier === 1) {
    const a = pickNumber(rng, 3, 'plain');
    const bHundreds = pick(
      rng,
      [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((h) => h !== Math.floor(a / 100)),
    );
    return [a, bHundreds * 100 + randInt(rng, 0, 99)];
  }
  const h = randInt(rng, 1, 9);
  const a = h * 100 + randInt(rng, 0, 99);
  let b = h * 100 + randInt(rng, 0, 99);
  if (b === a) b = a === h * 100 ? a + 1 : a - 1;
  return [a, b];
};

/** Two 4-digit numbers: T1 different thousands, T2/T3 the same prefix (legacy). */
const comparePair10000 = (rng: Rng, tier: SkillTier): [number, number] => {
  if (tier === 1) {
    const a = pickNumber(rng, 4, 'plain');
    const bThousands = pick(
      rng,
      [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((h) => h !== Math.floor(a / 1000)),
    );
    return [a, bThousands * 1000 + randInt(rng, 0, 999)];
  }
  // T2 shares the first two digits, T3 the first three (legacy).
  const prefix = tier === 2 ? randInt(rng, 10, 99) : randInt(rng, 100, 999);
  const scale = tier === 2 ? 100 : 10;
  const a = prefix * scale + randInt(rng, 0, scale - 1);
  let b = prefix * scale + randInt(rng, 0, scale - 1);
  if (b === a) b = a === prefix * scale ? a + 1 : a - 1;
  return [a, b];
};

/** Two 5-digit numbers: T1 different ten-thousands, T2+ the same first digit (legacy). */
const comparePair100000 = (rng: Rng, tier: SkillTier): [number, number] => {
  if (tier === 1) {
    const a = pickNumber(rng, 5, 'plain');
    const bTenThousands = pick(
      rng,
      [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((h) => h !== Math.floor(a / 10000)),
    );
    return [a, bTenThousands * 10000 + randInt(rng, 0, 9999)];
  }
  const first = randInt(rng, 1, 9);
  const a = first * 10000 + randInt(rng, 0, 9999);
  let b = first * 10000 + randInt(rng, 0, 9999);
  if (b === a) b = a === first * 10000 ? a + 1 : a - 1;
  return [a, b];
};

/** Two school libraries: which has more books? */
const compareBooksForm: NumberGenerator = (rng, tier) => {
  const [a, b] = comparePair1000(rng, tier);
  return compareStoryItem('num-compare-1000', tier, rng, 'compareBooks', a, b);
};

export const numCompare1000Forms: NumberGenerator = (rng, tier) => {
  if (!asStory(rng, tier)) return numCompare1000(rng, tier);
  return compareBooksForm(rng, tier);
};

/** Two communes: which has more people? (large-number form, see large-number-forms.) */
export const comparePopForm: NumberGenerator = (rng, tier) => {
  const [a, b] = comparePair10000(rng, tier);
  return compareStoryItem('num-compare-10000', tier, rng, 'comparePop', a, b);
};

/** Two stadiums: which has more seats? (large-number form, see large-number-forms.) */
export const compareSeatsForm: NumberGenerator = (rng, tier) => {
  const [a, b] = comparePair100000(rng, tier);
  return compareStoryItem('num-compare-100000', tier, rng, 'compareSeats', a, b);
};

/** House numbers on a street: the number line is the street itself. */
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

/** Village populations, ordered: the list is the communes' populations. */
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
      numberStep(ref('askPrev'), n - 1),
      numberStep(ref('askNext'), n + 1),
    ]);
  }
  if (tier === 2) {
    const n = randInt(rng, 100, 999);
    return numberItem(skillId, 2, ref('neighborsPage', { n }), [
      numberStep(ref('askPrev'), n - 1),
      numberStep(ref('askNext'), n + 1),
    ]);
  }
  const s = pick(rng, [1, -1] as const);
  const a = s === 1 ? (rng() < 0.15 ? 998 : randInt(rng, 100, 997)) : randInt(rng, 3, 1000);
  return numberItem(skillId, 3, ref('neighborsPageTrio', { a, b: a + s }), [
    numberStep(ref('askMissing'), a + 2 * s),
  ]);
};

export const numNeighbors1000Forms: NumberGenerator = (rng, tier) => {
  if (!asStory(rng, tier)) return numNeighbors1000(rng, tier);
  return neighborsPageForm(rng, tier);
};
