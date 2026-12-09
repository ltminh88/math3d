// Progress view model (parent "Tiến bộ" tab): rows for focus skills with attempts,
// weakest first. Pure, node-only. The view model never reads the UI strings:
// titles and bug labels resolve in src/ui/progress-view.ts.
import { describe, expect, it } from 'vitest';
import { FOCUS_SKILL_IDS } from './focus-skills';
import type { FactStat } from './learning-types';
import { type ProgressRow, progressRows } from './progress-view-model';

const stat = (partial: Partial<FactStat>): FactStat => ({
  attempts: 0,
  correct: 0,
  totalMs: 0,
  box: 1,
  lastSeenSession: 0,
  lastSeenAt: 0,
  streak: 0,
  fluent: false,
  errs: [],
  ...partial,
});

const key = (id: string): string => `sk:${id}`;

const rowFor = (rows: readonly ProgressRow[], id: string): ProgressRow | undefined =>
  rows.find((r) => r.skillId === id);

describe('progressRows', () => {
  it('returns no rows when nothing was attempted', () => {
    expect(progressRows({})).toEqual([]);
    expect(progressRows({ [key('add-sub-1000')]: stat({ attempts: 0 }) })).toEqual([]);
  });

  it('shows a focus skill with attempts, weakest first, with last-10 accuracy', () => {
    // add-sub-1000: 3 of the last 10 first tries correct (bits 0-2 set, rest clear).
    // meas-len-convert: 9 of the last 10 correct.
    const rows = progressRows({
      [key('add-sub-1000')]: stat({
        attempts: 12,
        correct: 4,
        box: 2,
        recent: 0b0000000111,
        recentCount: 10,
      }),
      [key('meas-len-convert')]: stat({
        attempts: 10,
        correct: 9,
        box: 4,
        recent: 0b1111111110,
        recentCount: 10,
      }),
    });
    expect(rows.map((r) => r.skillId)).toEqual(['add-sub-1000', 'meas-len-convert']);
    expect(rowFor(rows, 'add-sub-1000')).toMatchObject({ accuracy10: 0.3, ladder: 2 });
    expect(rowFor(rows, 'meas-len-convert')).toMatchObject({ accuracy10: 0.9, ladder: 4 });
  });

  it('carries the counted window: 3 of 4 recent tries, not a /10 guess', () => {
    const rows = progressRows({
      [key('add-sub-1000')]: stat({
        attempts: 4,
        correct: 3,
        box: 2,
        // Lowest 4 bits: 3 correct (bit 0 = most recent), 1 wrong.
        recent: 0b1011,
        recentCount: 4,
      }),
    });
    expect(rowFor(rows, 'add-sub-1000')).toMatchObject({
      accuracy10: 0.75,
      tried: 4,
      correct: 3,
      basis: 'recent',
    });
  });

  it('falls back to lifetime counts when the recent window is too small', () => {
    const rows = progressRows({
      [key('add-sub-1000')]: stat({
        attempts: 2,
        correct: 1,
        box: 1,
        recent: 0b01,
        recentCount: 2,
      }),
      [key('meas-len-convert')]: stat({ attempts: 10, correct: 7, box: 3 }),
    });
    expect(rowFor(rows, 'add-sub-1000')).toMatchObject({
      accuracy10: 0.5,
      tried: 2,
      correct: 1,
      basis: 'lifetime',
    });
    expect(rowFor(rows, 'meas-len-convert')).toMatchObject({
      accuracy10: 0.7,
      tried: 10,
      correct: 7,
      basis: 'lifetime',
    });
  });

  it('skips skills outside the focus set, even with attempts', () => {
    const rows = progressRows({
      [key('add-sub-1000')]: stat({ attempts: 5, correct: 5, box: 5 }),
      'mul:3x4': stat({ attempts: 5, correct: 0, box: 1 }),
      [key('wp-times-then-add')]: stat({ attempts: 5, correct: 0, box: 1 }),
    });
    expect(rows.map((r) => r.skillId)).toEqual(['add-sub-1000']);
  });

  it('lists labelled bugs (seen at least twice in the last 5)', () => {
    const rows = progressRows({
      [key('add-sub-1000')]: stat({
        attempts: 6,
        correct: 3,
        box: 2,
        bugs: ['forgot-carry', 'near-miss', 'forgot-carry', 'near-miss', 'wrong-step'],
      }),
    });
    expect(rowFor(rows, 'add-sub-1000')?.bugs).toEqual(['forgot-carry', 'near-miss']);
  });

  it('breaks accuracy ties by lower ladder, then more bugs, then skill id', () => {
    const rows = progressRows({
      [key('meas-len-compare')]: stat({
        attempts: 4,
        correct: 2,
        box: 2,
        bugs: ['unit-factor', 'unit-factor'],
      }),
      [key('add-sub-1000')]: stat({ attempts: 4, correct: 2, box: 2 }),
      [key('meas-len-convert')]: stat({ attempts: 4, correct: 2, box: 3 }),
    });
    // All at 0.5: box 2 before box 3; among box 2, the one with a labelled bug first.
    expect(rows.map((r) => r.skillId)).toEqual([
      'meas-len-compare',
      'add-sub-1000',
      'meas-len-convert',
    ]);
  });

  it('clamps the ladder to the 5 steps', () => {
    const rows = progressRows({
      [key('add-sub-1000')]: stat({ attempts: 1, correct: 1, box: 9 }),
    });
    expect(rowFor(rows, 'add-sub-1000')).toMatchObject({ ladder: 5 });
  });

  it('covers every focus id (no row is dropped by a typo in the set)', () => {
    const stats: Record<string, FactStat> = {};
    for (const id of FOCUS_SKILL_IDS) stats[key(id)] = stat({ attempts: 1, correct: 1, box: 3 });
    const rows = progressRows(stats);
    expect(rows).toHaveLength(FOCUS_SKILL_IDS.length);
    expect(new Set(rows.map((r) => r.skillId)).size).toBe(FOCUS_SKILL_IDS.length);
  });
});
