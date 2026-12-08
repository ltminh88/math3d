// Overlap with the last run (no-repeat plan, phase 01): the k = 1 repeat
// count per run and the overlap the pool forces.
import { describe, expect, it } from 'vitest';
import {
  forcedByItemPools,
  forcedCells,
  forcedOverlap,
  forcedOverlapPerRun,
  lastRunShare,
} from './last-run-overlap';
import { mathRow } from './last-run-overlap-table';
import { mathGroupOf } from './math-skill-pool-groups';
import { recordRuns } from './repeat-metrics';

describe('overlapWithLastRun', () => {
  it('counts distinct items of a run that the previous run had', () => {
    const rs = recordRuns([
      ['a', 'b'],
      ['b', 'c'],
      ['c', 'd'],
    ]);
    expect(rs.map((r) => r.overlapWithLastRun)).toEqual([0, 1, 1]);
  });

  it('is 0 for the first run and counts an in-run duplicate once', () => {
    const rs = recordRuns([
      ['a', 'a', 'b'],
      ['a', 'a', 'a', 'c'],
    ]);
    expect(rs[0]?.overlapWithLastRun).toBe(0);
    expect(rs[1]?.overlapWithLastRun).toBe(1);
  });

  it('looks only at the run right before, not the window', () => {
    const rs = recordRuns([['a'], ['b'], ['a']]);
    expect(rs[2]).toMatchObject({ overlapWithLastRun: 0, seenInPreviousRuns: 1 });
  });
});

describe('forcedOverlap', () => {
  it('is 0 for an empty pool', () => {
    expect(forcedOverlap(0, 3)).toBe(0);
  });

  it('forces the whole share when the pool is exactly one run', () => {
    expect(forcedOverlap(4, 4)).toBe(4);
  });

  it('forces nothing from a pool of twice the share up', () => {
    expect(forcedOverlap(8, 4)).toBe(0);
    expect(forcedOverlap(7, 4)).toBe(1);
    expect(forcedOverlap(1000, 10)).toBe(0);
  });

  it('never forces more than the distinct items a run can hold', () => {
    expect(forcedOverlap(3, 5)).toBe(3);
  });

  it('uses the previous run share when it differs', () => {
    expect(forcedOverlap(5, 3, 0)).toBe(0);
    expect(forcedOverlap(5, 3, 4)).toBe(2);
  });

  it('sums the forced overlap of each group, run after run', () => {
    const pools: Record<string, number> = { x: 3, y: 100 };
    const runs = [['x', 'x', 'y'], ['x', 'x', 'y'], ['y']];
    expect(forcedOverlapPerRun(runs, (g) => pools[g] ?? 0)).toEqual([0, 1, 0]);
  });
});

describe('lastRunShare', () => {
  it('leaves the first run out and rounds percents to one decimal', () => {
    const rs = recordRuns([
      ['a', 'b', 'c'],
      ['a', 'd', 'e'],
      ['f', 'g', 'h'],
    ]);
    expect(lastRunShare(rs, [0, 1, 0])).toEqual({
      items: 6,
      overlap: 1,
      forced: 1,
      overlapPct: 16.7,
      forcedPct: 16.7,
    });
  });

  it('is all zero for a single run', () => {
    expect(lastRunShare(recordRuns([['a']]), [0])).toMatchObject({ items: 0, overlapPct: 0 });
  });

  it('names only the groups whose pool forces an overlap', () => {
    const pools: Record<string, number> = { x: 3, y: 100 };
    const runs = [
      ['x', 'x', 'y'],
      ['x', 'x', 'y'],
    ];
    expect(forcedCells(runs, (g) => pools[g] ?? 0)).toEqual(['x (pool 3)']);
  });
});

describe('math last-run rows', () => {
  it('groups table facts by op and skill items by skill + tier', () => {
    expect(mathGroupOf('mul:3x7|direct')).toBe('mul facts');
    expect(mathGroupOf('div:21/7|div-link')).toBe('div facts');
    expect(mathGroupOf('meas-len|t2|story;step')).toBe('meas-len|t2');
  });

  it('table facts force an overlap only past the facts the runs showed', () => {
    const rs = recordRuns([
      ['mul:2x3|direct', 'mul:2x4|direct'],
      ['mul:2x4|direct', 'mul:2x5|direct'],
    ]);
    const row = mathRow('lesson', 'tables', rs);
    expect(row).toMatchObject({ items: 2, overlap: 1, forced: 1, overlapPct: 50, forcedPct: 50 });
    expect(row.forcedCells).toEqual(['mul facts (pool 3)']);
  });
});

describe('forcedByItemPools (English slots)', () => {
  const four = new Set([1, 2, 3, 4]);

  it('slots that differ only in tier or skill but share one pool of 4 force 4', () => {
    // letters t1 x3 + sounds t1 x3, then letters t2 x3 + sounds t3 x3: one pool.
    const pools = [Array.from({ length: 6 }, () => four), Array.from({ length: 6 }, () => four)];
    const items = [
      [1, 2, 3, 4, 1, 2],
      [1, 2, 3, 4, 3, 4],
    ];
    const labels = [
      ['letters', 'letters', 'letters', 'sounds', 'sounds', 'sounds'],
      ['letters', 'letters', 'letters', 'sounds', 'sounds', 'sounds'],
    ];
    expect(forcedByItemPools(pools, items, labels)).toEqual({
      perRun: [0, 4],
      cells: ['letters (pool 4)', 'sounds (pool 4)'],
    });
  });

  it('a narrow pool inside the previous run forces even next to a wide pool', () => {
    const pools = [[new Set([1]), new Set([1, 2, 3])], [new Set([1])]];
    const out = forcedByItemPools(pools, [[1, 2], [1]], [['narrow', 'wide'], ['narrow']]);
    expect(out).toEqual({ perRun: [0, 1], cells: ['narrow (pool 1)'] });
  });

  it('forces only what fresh items cannot cover', () => {
    const wide = new Set([1, 2, 3]);
    const pools = [
      [wide, wide],
      [wide, wide],
      [wide, wide],
    ];
    const labels = pools.map(() => ['w', 'w']);
    expect(
      forcedByItemPools(
        pools,
        [
          [1, 2],
          [3, 1],
          [2, 3],
        ],
        labels,
      ).perRun,
    ).toEqual([0, 1, 1]);
    const roomy = [[new Set([1, 2, 3, 4])], [new Set([1, 2, 3, 4])]];
    expect(forcedByItemPools(roomy, [[1], [2]], [['r'], ['r']]).perRun).toEqual([0, 0]);
  });

  it('matches slots for real, not greedily', () => {
    // Pools {1,2} and {1}: a greedy pick gives item 1 to the first slot and
    // leaves the second empty. A real matching shows 2 distinct items.
    const pools = [[new Set([9])], [new Set([1, 2]), new Set([1])]];
    const labels = [['p'], ['a', 'b']];
    // Previous run [9]: both items are fresh, nothing forced.
    expect(forcedByItemPools(pools, [[9], [2, 1]], labels).perRun).toEqual([0, 0]);
    // Previous run [2]: D = 2 but only item 1 is fresh (F = 1), so 1 is forced;
    // greedy would see D = 1 and report 0.
    const afterTwo = [[new Set([2])], pools[1] ?? []];
    expect(forcedByItemPools(afterTwo, [[2], [2, 1]], labels)).toEqual({
      perRun: [0, 1],
      cells: ['b (pool 1)'],
    });
  });
});
