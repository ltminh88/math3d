// Math plan Phase 7 (KNTT B45 / B59): make the largest and smallest four-digit
// number from four digit cards (T2+ of num-place-value-10000; a 0 card in half
// of T2 and always at T3, never in front) and the digit riddle — two place clues and "the rest are k"
// name one five-digit number (T3 of num-expand-100000, MCQ).
import { type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { type Candidate, numberStep, optionsFrom, ref } from '../reasoning/reasoning-distractors';
import { numberItem, taggedDistractors } from './numbers-distractors';
import { fromDigits, RANGE_100000 } from './numbers-ranges';
import type { PlaceName } from './numbers-scene-types';

/** Four card digits: T2 four different digits, half the time one is 0; T3 one or two 0s. */
function cardDigits(rng: Rng, tier: SkillTier): number[] {
  const nonZero = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  if (tier === 2) return rng() < 0.5 ? nonZero.slice(0, 4) : [0, ...nonZero.slice(0, 3)];
  return rng() < 0.3 ? [0, 0, ...nonZero.slice(0, 2)] : [0, ...nonZero.slice(0, 3)];
}

/** Largest and smallest number from the cards: the smallest never starts with 0. */
export function digitCards(rng: Rng, tier: SkillTier, skillId: string): PracticeItem {
  const cards = shuffle(rng, cardDigits(rng, tier));
  const desc = [...cards].sort((x, y) => y - x);
  const asc = [...cards].sort((x, y) => x - y);
  const lead = asc.findIndex((d) => d !== 0);
  const smallest = [asc[lead] as number, ...asc.filter((_, i) => i !== lead)];
  return numberItem(skillId, tier, ref('digitCards', { digits: cards.join(', ') }), [
    numberStep(ref('askCardsLargest'), fromDigits(desc)),
    numberStep(ref('askCardsSmallest'), fromDigits(smallest)),
  ]);
}

const PLACES: readonly PlaceName[] = ['tenThousands', 'thousands', 'hundreds', 'tens', 'ones'];

/**
 * Digit riddle (T3): the digits at two places, the higher place first, and one
 * digit for every other place. The rest are 0 only when the ten-thousands digit
 * is given (no leading zero). Options: the right number, the two clue digits
 * swapped, a clue digit one place off, then the tagged number distractors — any
 * number but the right one breaks a clue. Every option is a five-digit number,
 * like the answer the story names; a draw with fewer than two such distractors
 * is redrawn.
 */
export function digitRiddle(rng: Rng, tier: SkillTier, skillId: string): PracticeItem {
  for (;;) {
    const item = riddleDraw(rng, tier, skillId);
    if (item) return item;
  }
}

function riddleDraw(rng: Rng, tier: SkillTier, skillId: string): PracticeItem | undefined {
  const [i, j] = shuffle(rng, [0, 1, 2, 3, 4])
    .slice(0, 2)
    .sort((x, y) => x - y) as [number, number];
  const k = i === 0 && rng() < 0.6 ? 0 : randInt(rng, 1, 9);
  const [d1, d2] = shuffle(
    rng,
    [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== k),
  ) as [number, number];
  const build = (at: Readonly<Record<number, number>>) =>
    fromDigits(PLACES.map((_, p) => at[p] ?? k));
  const n = build({ [i]: d1, [j]: d2 });
  const inside = (p: number) => p >= 0 && p <= 4;
  const moved: Candidate<number>[] = [
    ...[j - 1, j + 1].filter((p) => inside(p) && p !== i).map((p) => build({ [i]: d1, [p]: d2 })),
    ...[i - 1, i + 1].filter((p) => inside(p) && p !== j).map((p) => build({ [p]: d1, [j]: d2 })),
  ].map((value) => ({ value, misconception: 'wrong-place' as const }));
  const swapped: Candidate<number> = {
    value: build({ [i]: d2, [j]: d1 }),
    misconception: 'swapped-digits',
  };
  const candidates = [swapped, ...moved, ...taggedDistractors(n, RANGE_100000)].filter(
    (c) => c.value >= RANGE_100000 / 10 && c.value < RANGE_100000 && c.value !== n,
  );
  if (new Set(candidates.map((c) => c.value)).size < 2) return undefined;
  const story = ref('digitRiddle', {
    p1: `i:${PLACES[i]}`,
    d1,
    p2: `i:${PLACES[j]}`,
    d2,
    k,
  });
  return numberItem(skillId, tier, story, [
    {
      kind: 'choice',
      prompt: ref('askWhichNumber'),
      options: optionsFrom(rng, n, candidates, (v) => ref('num', { n: v })),
    },
  ]);
}
