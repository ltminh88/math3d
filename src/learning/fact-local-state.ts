import type { FactLocalState, FactStat } from './learning-types';

/** What only this device keeps of a fact, beside the numbers that travel in a save code. */
export const localStateOf = (stat: FactStat): FactLocalState => ({
  streak: stat.streak,
  fluent: stat.fluent,
  errs: stat.errs,
  bugs: stat.bugs,
  recent: stat.recent,
  recentCount: stat.recentCount,
  seen: stat.seen,
  sums: stat.sums,
});
