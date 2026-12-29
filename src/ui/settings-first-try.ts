// The settings "Trả lời đúng" percent counts first tries only: per skill the last
// recorded first tries (recent mask, at most 10), or — for a record from before the
// mask existed — its correct share of at most the last 10 attempts. Floored, so one
// wrong first try never shows 100 %.
export interface FirstTryStat {
  readonly attempts: number;
  readonly correct: number;
  readonly recent?: number;
  readonly recentCount?: number;
}

const RECENT_KEPT = 10;

function bitsSet(mask: number, count: number): number {
  let bits = 0;
  for (let bit = 0; bit < count; bit++) if ((mask >> bit) & 1) bits++;
  return bits;
}

/** Whole percent of first tries answered right, across every skill; 0 when none. */
export function firstTryPercent(stats: readonly FirstTryStat[]): number {
  let tried = 0;
  let right = 0;
  for (const stat of stats) {
    if (stat.recentCount !== undefined) {
      const n = Math.min(stat.recentCount, RECENT_KEPT);
      tried += n;
      right += bitsSet(stat.recent ?? 0, n);
    } else if (stat.attempts > 0) {
      const n = Math.min(stat.attempts, RECENT_KEPT);
      tried += n;
      right += (n * stat.correct) / stat.attempts;
    }
  }
  // Multiply before dividing (plus a hair for float error) so an exact percent
  // like 29/50 floors to 58, not 57; a true 99.9 still floors to 99.
  return tried === 0 ? 0 : Math.floor((right * 100) / tried + 1e-9);
}
