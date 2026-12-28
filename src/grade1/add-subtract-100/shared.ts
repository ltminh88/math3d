// What the questions of block 4 share: two numbers whose columns never carry or borrow —
// each column's total is at most nine, and the top digit is never under the bottom one.
import { type Rng, randInt } from '../../learning/seeded-rng';

export const tensOf = (n: number): number => Math.floor(n / 10);
export const onesOf = (n: number): number => n % 10;

/** A pair to add: tens with tens and ones with ones both stay within nine. */
export function addPair(rng: Rng, tensMax = 8, bTensMax = 9): readonly [number, number] {
  for (;;) {
    const aTens = randInt(rng, 1, tensMax);
    const bTens = randInt(rng, 0, Math.min(bTensMax, 9 - aTens));
    const aOnes = randInt(rng, 0, 9);
    const bOnes = randInt(rng, 0, 9 - aOnes);
    if (bTens * 10 + bOnes >= 2) return [aTens * 10 + aOnes, bTens * 10 + bOnes];
  }
}

/** A pair to subtract: every digit of the second stands under a digit at least as big. */
export function subtractPair(rng: Rng, tensMax = 9, bTensMax = 9): readonly [number, number] {
  for (;;) {
    const aTens = randInt(rng, 1, tensMax);
    const bTens = randInt(rng, 0, Math.min(bTensMax, aTens));
    const aOnes = randInt(rng, 0, 9);
    const bOnes = randInt(rng, 0, aOnes);
    if (bTens * 10 + bOnes >= 2) return [aTens * 10 + aOnes, bTens * 10 + bOnes];
  }
}

/** No column carries when a and b are added. */
export const noCarry = (a: number, b: number): boolean =>
  tensOf(a) + tensOf(b) <= 9 && onesOf(a) + onesOf(b) <= 9;

/** No column borrows when b is taken from a. */
export const noBorrow = (a: number, b: number): boolean =>
  tensOf(a) >= tensOf(b) && onesOf(a) >= onesOf(b);
