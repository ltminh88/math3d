// What the questions of block 3 share: wrong numbers that are a child's own slips with two
// digits — the digits swapped, a ten too many or too few, one out.
import { type Rng, shuffle } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';

export const tensOf = (n: number): number => Math.floor(n / 10);
export const onesOf = (n: number): number => n % 10;
export const swapped = (n: number): number => onesOf(n) * 10 + tensOf(n);

/** Two wrong numbers beside a two-digit answer, never the answer, never past one hundred. */
export function slipsBeside100(answer: number): readonly [number, number] {
  const slips: number[] = [];
  for (const slip of [swapped(answer), answer + 10, answer - 10, answer + 1, answer - 1])
    if (slip !== answer && slip >= 0 && slip <= 100 && !slips.includes(slip)) slips.push(slip);
  return [slips[0] as number, slips[1] as number];
}

/** Three number buttons, the right one among the slips, in no fixed place. */
export function numberChoices100(rng: Rng, answer: number): ChoiceOption[] {
  return shuffle(
    rng,
    [answer, ...slipsBeside100(answer)].map((n) => ({
      id: String(n),
      label: { key: 'n', params: { n } },
      correct: n === answer,
    })),
  );
}

/** The words of a number, in whichever language the child reads: `w:45` in a prompt. */
export const wordsParam = (n: number): string => `w:${n}`;
