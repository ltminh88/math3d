// The three M6 compare stories (question-variety M6), split out of
// m6-numbers-forms.ts (R358 nit: that file was 219 lines). The pair drawing
// mirrors the legacy tier drawing (T1 different leading place, T2+ the same
// leading place); the story only changes the story key. The direct skills pick
// legacy/story 50/50 (the M3 pattern); the large-number skills add one row to
// LARGE_NUMBER_FORMS (see large-number-forms.ts).
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { ref } from '../reasoning/reasoning-distractors';
import type { NumberGenerator } from './number-item-for-skill';
import { numberItem, signChoiceStep } from './numbers-distractors';
import { pickNumber } from './place-value-generators';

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
export const compareBooksForm: NumberGenerator = (rng, tier) => {
  const [a, b] = comparePair1000(rng, tier);
  return compareStoryItem('num-compare-1000', tier, rng, 'compareBooks', a, b);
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
