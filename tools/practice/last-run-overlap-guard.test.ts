// Guard on the last-run overlap meter: every lesson, daily run, map level, map
// stage and English stage may share with the run right before it only what its
// pool forces. Adding content must never bring an avoidable repeat back.
import { beforeAll, describe, expect, it } from 'vitest';
import { buildLastRunOverlapReport, type OverlapRow } from './last-run-overlap-table';

type Row = Pick<OverlapRow, 'scope' | 'name' | 'overlap' | 'forced'>;

/** Rows whose overlap with the previous run goes past their forced overlap. */
function overForced(rows: readonly Row[], tolerance = 0): string[] {
  return rows
    .filter((r) => r.overlap > r.forced + tolerance)
    .map((r) => `${r.scope} ${r.name}: overlap ${r.overlap} > forced ${r.forced}`);
}

describe('overForced', () => {
  it('names a row that repeats more than its pool forces, and only that row', () => {
    const rows: Row[] = [
      { scope: 'lesson', name: 'ok', overlap: 0, forced: 0 },
      { scope: 'english', name: 'small pool', overlap: 4, forced: 4 },
      { scope: 'daily', name: 'avoidable', overlap: 3, forced: 1 },
    ];
    expect(overForced(rows)).toEqual(['daily avoidable: overlap 3 > forced 1']);
  });

  it('passes a row exactly at its forced overlap', () => {
    expect(overForced([{ scope: 'level', name: 'x', overlap: 2, forced: 2 }])).toEqual([]);
  });
});

describe('last-run overlap stays at the forced minimum', () => {
  let rows: OverlapRow[] = [];
  let stages: OverlapRow[] = [];

  beforeAll(() => {
    const report = JSON.parse(buildLastRunOverlapReport('guard').json) as {
      rows: OverlapRow[];
      stages: OverlapRow[];
    };
    rows = report.rows;
    stages = report.stages;
  }, 300000);

  it('measures every scope', () => {
    const scopes = new Set(rows.map((r) => r.scope));
    expect([...scopes].sort()).toEqual(['daily', 'english', 'lesson', 'level']);
    expect(stages.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.items > 0)).toBe(true);
  });

  it('lessons, daily runs, map levels and English stages: overlap ≤ forced', () => {
    expect(overForced(rows)).toEqual([]);
  });

  it('every map stage played again: overlap ≤ forced', () => {
    expect(overForced(stages)).toEqual([]);
  });
});
