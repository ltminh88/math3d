// Overlap with the last run (no-repeat plan, phase 01): what a run shares with
// the run right before it (`RunRecord.overlapWithLastRun`), and how much of
// that a small pool forces. A run's slots are grouped by the pool they draw
// from (math: skill + tier, or the table facts; English: the round slot).
import type { RunRecord } from './repeat-metrics';

/**
 * Overlap with the previous run that no draw can avoid: a pool of `pool`
 * distinct items, `share` slots in this run and `prevShare` in the previous
 * one. Each run holds at most `pool` distinct items, so the overlap is at
 * least what the two runs need beyond the pool: max(0, 2 x share - pool)
 * when the shares match.
 */
export function forcedOverlap(pool: number, share: number, prevShare = share): number {
  const now = Math.min(share, pool);
  const before = Math.min(prevShare, pool);
  return Math.max(0, now + before - pool);
}

const groupCounts = (groups: readonly (readonly string[])[]): Map<string, number>[] =>
  groups.map((run) => {
    const m = new Map<string, number>();
    for (const g of run) m.set(g, (m.get(g) ?? 0) + 1);
    return m;
  });

/** Forced overlap per run (first run 0): `groups[r]` is the pool group of each
 * slot of run r, `poolOf` the group's distinct-item count. */
export function forcedOverlapPerRun(
  groups: readonly (readonly string[])[],
  poolOf: (group: string) => number,
): number[] {
  const counts = groupCounts(groups);
  return counts.map((now, r) => {
    const before = counts[r - 1];
    if (!before) return 0;
    let forced = 0;
    for (const [g, share] of now) forced += forcedOverlap(poolOf(g), share, before.get(g) ?? 0);
    return forced;
  });
}

/** Groups whose pool forces an overlap in at least one run, as `group (pool N)`. */
export function forcedCells(
  groups: readonly (readonly string[])[],
  poolOf: (group: string) => number,
): string[] {
  const counts = groupCounts(groups);
  const cells = new Set<string>();
  counts.forEach((now, r) => {
    const before = counts[r - 1];
    if (!before) return;
    for (const [g, share] of now) {
      if (forcedOverlap(poolOf(g), share, before.get(g) ?? 0) > 0) cells.add(g);
    }
  });
  return [...cells].sort().map((g) => `${g} (pool ${poolOf(g)})`);
}

export interface LastRunShare {
  /** Items of every run but the first (the first has no previous run). */
  readonly items: number;
  readonly overlap: number;
  readonly forced: number;
  /** Overlap over `items`, in percent, one decimal. */
  readonly overlapPct: number;
  readonly forcedPct: number;
}

/** Sums the overlap and the forced overlap over runs 2..N. */
export function lastRunShare(
  records: readonly RunRecord[],
  forcedPerRun: readonly number[],
): LastRunShare {
  const later = records.slice(1);
  const items = later.reduce((a, r) => a + r.items.length, 0);
  const overlap = later.reduce((a, r) => a + r.overlapWithLastRun, 0);
  const forced = forcedPerRun.slice(1).reduce((a, f) => a + f, 0);
  const pct = (x: number): number => (items === 0 ? 0 : Math.round((x / items) * 1000) / 10);
  return { items, overlap, forced, overlapPct: pct(overlap), forcedPct: pct(forced) };
}
