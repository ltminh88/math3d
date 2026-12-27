// The two numbers of a sum within ten: 66 pairs, 21 of them with a zero. A zero is worth meeting but
// teaches little, so it comes in one question of twelve; the other 45 pairs are all alike.
import { pick, type Rng } from '../../learning/seeded-rng';

const TEN = 10;
const ZERO_SHARE = 1 / 12;

export interface PairWithin {
  readonly a: number;
  readonly b: number;
}

const numbers = (from: number, to: number): readonly number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const PAIRS: readonly PairWithin[] = numbers(1, TEN - 1).flatMap((a) =>
  numbers(1, TEN - a).map((b) => ({ a, b })),
);
const WITH_ZERO: readonly PairWithin[] = [
  ...numbers(0, TEN).map((n) => ({ a: n, b: 0 })),
  ...numbers(1, TEN).map((n) => ({ a: 0, b: n })),
];

/** `a` and `b` add up to ten at most. */
export const pairToAdd = (rng: Rng): PairWithin =>
  pick(rng, rng() < ZERO_SHARE ? WITH_ZERO : PAIRS);

/** `a` is what there is, ten at most, and `b` what goes. */
export function pairToTake(rng: Rng): PairWithin {
  const { a: rest, b } = pairToAdd(rng);
  return { a: rest + b, b };
}

/** A sum or a difference as it stands in the question, and what it comes to. */
export interface Side {
  readonly key: 'sum' | 'difference';
  readonly a: number;
  readonly b: number;
  readonly worth: number;
}

/** One without a zero that comes to `worth`, between one and ten. */
export function sideWorth(rng: Rng, worth: number): Side {
  const sums: readonly Side[] = numbers(1, worth - 1).map((a) => ({
    key: 'sum',
    a,
    b: worth - a,
    worth,
  }));
  const differences: readonly Side[] = numbers(1, TEN - worth).map((b) => ({
    key: 'difference',
    a: worth + b,
    b,
    worth,
  }));
  const kinds = [sums, differences].filter((kind) => kind.length > 0);
  return pick(rng, pick(rng, kinds));
}

/** The side as it is written: "4 + 3". */
export const written = ({ key, a, b }: Side): string => `${a} ${key === 'sum' ? '+' : '−'} ${b}`;
