// The answers a child chooses from when a question is about two numbers. Beside the right one stand
// a child's own slips: one thing missed or counted twice, a number copied from the question, the
// other sign. None of the others is right as well: "3 + 2" never stands beside "2 + 3".
import { type Rng, shuffle } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import type { PairWithin } from './pairs-within-ten';

export type Sign = '+' | '−';

const MOST = 10;
const WRONG = 2;

export const worthOf = ({ a, b }: PairWithin, sign: Sign): number => (sign === '+' ? a + b : a - b);

/** The answer as a number among two others. */
export function numbersToChoose(rng: Rng, pair: PairWithin, sign: Sign): readonly ChoiceOption[] {
  const { a, b } = pair;
  const right = worthOf(pair, sign);
  const [near, alsoNear] = shuffle(rng, [right - 1, right + 1]) as [number, number];
  const copied = sign === '+' ? Math.max(a, b) : b;
  // Joining two groups never gives nothing; taking away may.
  const least = sign === '+' ? 1 : 0;
  const wrong = [...new Set([near, copied, alsoNear, right - 2, right + 2])]
    .filter((n) => n !== right && n >= least && n <= MOST)
    .slice(0, WRONG);
  return shuffle(
    rng,
    [right, ...wrong].map((n) => ({
      id: String(n),
      label: { key: 'n', params: { n } },
      correct: n === right,
    })),
  );
}

interface Written extends PairWithin {
  readonly sign: Sign;
}

const mayStand = ({ a, b, sign }: Written): boolean =>
  a >= 1 && b >= 1 && (sign === '+' ? a + b <= MOST : a <= MOST && b <= a);

/** The same sign with one of its numbers one off. */
function oneOff(rng: Rng, { a, b }: PairWithin, sign: Sign): readonly Written[] {
  const slips = shuffle(rng, [
    { a: a + 1, b, sign },
    { a: a - 1, b, sign },
    { a, b: b + 1, sign },
    { a, b: b - 1, sign },
  ]).filter(mayStand);
  // Of 7 things 4 leave: "7 − 3" is true of that picture as well, it tells how many leave.
  if (sign === '−') return slips.filter((it) => !(it.a === a && it.b === a - b));
  // Beside two like groups "3 + 4" and "4 + 3" would be one slip written twice.
  return a === b ? [slips[0] as Written, { a: a - 1, b: b - 1, sign }] : slips;
}

/** The sum that fits the picture or the story, among two that do not. */
export function sumsToChoose(rng: Rng, { a, b }: PairWithin, sign: Sign): readonly ChoiceOption[] {
  const otherSign: Written =
    sign === '+' ? { a: Math.max(a, b), b: Math.min(a, b), sign: '−' } : { a, b, sign: '+' };
  // Two like groups are never taken for "3 − 3", and "7 + 5" is beyond the numbers of this block.
  const swapped = (sign === '−' || a !== b) && mayStand(otherSign) ? [otherSign] : [];
  const wrong = [...swapped, ...oneOff(rng, { a, b }, sign)].slice(0, WRONG);
  return shuffle(
    rng,
    [{ a, b, sign }, ...wrong].map((it, i) => ({
      id: `${it.a}${it.sign}${it.b}`,
      label: { key: it.sign === '+' ? 'sum' : 'difference', params: { a: it.a, b: it.b } },
      correct: i === 0,
    })),
  );
}
