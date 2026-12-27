// Which sum a run asks next, where the device remembers the sums one by one (asked-sums.ts): one that
// went wrong comes back before the others, then come those never asked, then the one asked longest
// ago. The generator deals at random, so this looks through many of its questions for the best one.
import { sumAsked } from '../../grade1/grade1-item';
import { askedSums, missedSums } from '../../learning/asked-sums';
import type { FactStat } from '../../learning/learning-types';
import type { PracticeItem } from '../../practice/practice-scene';

/** Enough to meet each of the 45 sums without a zero; those with one are dealt far less often. */
const LOOKS = 400;
const LOOKS_FOR_A_RARE_ONE = 2000;

export interface SumWanted {
  /** Whether it may be one that went wrong before. */
  readonly again: boolean;
  readonly rare: boolean;
  /** Asked in this run or the one before, or its answer has come up too often. */
  readonly unwanted: (item: PracticeItem) => boolean;
}

export function nextSum(
  draw: () => PracticeItem,
  stat: FactStat | undefined,
  { again, rare, unwanted }: SumWanted,
): PracticeItem {
  const asked = askedSums(stat);
  const missed = missedSums(stat);
  const first = again && missed.length > 0 ? 0 : 1;
  /** The lower the sooner: 0 went wrong, 1 was never asked. Where one that went wrong is not wanted
   *  it waits behind all others, however long ago it was asked. */
  const placeOf = (sum: string): number => {
    const place = asked.indexOf(sum) + 2;
    if (!missed.includes(sum)) return place;
    return again ? 0 : asked.length + place;
  };
  let best: PracticeItem | undefined;
  let bestPlace = Number.POSITIVE_INFINITY;
  for (let i = 0; i < (rare ? LOOKS_FOR_A_RARE_ONE : LOOKS) && bestPlace > first; i++) {
    const item = draw();
    const place = placeOf(sumAsked(item) ?? '');
    if (place >= bestPlace || unwanted(item)) continue;
    best = item;
    bestPlace = place;
  }
  return best ?? draw();
}
