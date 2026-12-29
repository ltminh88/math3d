// Some grade-1 skills ask sums a child should know by heart one day. The device remembers those one
// by one, like the facts of the times tables: every sum once, the last one asked at the end, with a
// mark while it still has to be got right. What to ask next is decided in next-sum.ts.
import type { FactStat } from './learning-types';

const TO_GET_RIGHT = '!';
/** A guard against a list that grows for ever; a skill with more sums than this forgets its oldest. */
const SUMS_KEPT = 200;

export interface SumTry {
  readonly correct: boolean;
  readonly firstTry: boolean;
  readonly usedHint: boolean;
}

const nameOf = (kept: string): string => kept.replace(TO_GET_RIGHT, '');
const isMissed = (kept: string): boolean => kept.endsWith(TO_GET_RIGHT);

/** The sums asked so far, the one asked longest ago first. */
export const askedSums = (stat: FactStat | undefined): readonly string[] =>
  (stat?.sums ?? []).map(nameOf);

/** Those that went wrong and have not been right at the first try, without a hint, since. */
export const missedSums = (stat: FactStat | undefined): readonly string[] =>
  (stat?.sums ?? []).filter(isMissed).map(nameOf);

/** Pure; a question that is about no sum changes nothing. */
export function rememberSum(stat: FactStat, sum: string | undefined, how: SumTry): FactStat {
  if (sum === undefined) return stat;
  const kept = stat.sums ?? [];
  const wrong = !how.correct || !how.firstTry;
  const missed = wrong || (how.usedHint && kept.includes(sum + TO_GET_RIGHT));
  const others = kept.filter((older) => nameOf(older) !== sum);
  return { ...stat, sums: [...others, missed ? sum + TO_GET_RIGHT : sum].slice(-SUMS_KEPT) };
}
