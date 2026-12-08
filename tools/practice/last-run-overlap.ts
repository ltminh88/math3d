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

export interface PooledForced {
  /** Forced overlap per run (first run 0). */
  readonly perRun: number[];
  /** Labels of slots that could not get an item outside the previous run, as `label (pool N)`. */
  readonly cells: string[];
}

/** Which slots get a different item each, using only `allowed` items (Kuhn's
 * augmenting paths). Augmenting never unmatches an item, so a maximum
 * matching can keep every item a fresh-only matching used. */
function matchSlots(
  pools: readonly ReadonlySet<number>[],
  allowed: (fp: number) => boolean,
): boolean[] {
  const owner = new Map<number, number>();
  const assign = (slot: number, visited: Set<number>): boolean => {
    for (const fp of pools[slot] ?? []) {
      if (!allowed(fp) || visited.has(fp)) continue;
      visited.add(fp);
      const other = owner.get(fp);
      if (other === undefined || assign(other, visited)) {
        owner.set(fp, slot);
        return true;
      }
    }
    return false;
  };
  return pools.map((_, slot) => assign(slot, new Set()));
}

/**
 * Forced overlap from the items each slot can draw (English: one pool per
 * slot, compared by fingerprint, so tiers and sibling skills that ask the
 * same questions share them). A run that shows as many distinct items as
 * its slots allow (D) and as many outside the previous run as possible (F)
 * overlaps it by exactly D - F: the least any draw can reach.
 */
export function forcedByItemPools(
  runPools: readonly (readonly ReadonlySet<number>[])[],
  runItems: readonly (readonly number[])[],
  runLabels: readonly (readonly string[])[],
): PooledForced {
  const cells = new Set<string>();
  const perRun = runPools.map((pools, r) => {
    const prev = new Set(runItems[r - 1] ?? []);
    if (r === 0) return 0;
    const distinct = matchSlots(pools, () => true).filter(Boolean).length;
    const fresh = matchSlots(pools, (fp) => !prev.has(fp));
    const forced = distinct - fresh.filter(Boolean).length;
    if (forced > 0) {
      fresh.forEach((ok, slot) => {
        if (!ok) cells.add(`${runLabels[r]?.[slot]} (pool ${pools[slot]?.size ?? 0})`);
      });
    }
    return forced;
  });
  return { perRun, cells: [...cells].sort() };
}
