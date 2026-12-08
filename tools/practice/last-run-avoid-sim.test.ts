// No-repeat plan, phase 02: replaying a lesson draws around the run right
// before it (the device's last-run list), measured with the run sims.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../../src/learning/fact-key';
import type { FactStat } from '../../src/learning/learning-types';
import { plannableKeys } from '../../src/learning/lesson-planner';
import { type TableQuestionForm, tableFormFingerprint } from '../../src/quiz/table-question-forms';
import { forcedOverlap } from './last-run-overlap';
import { mathGroupOf, skillPool } from './math-skill-pool-groups';
import { type RunRecord, syntheticStats } from './repeat-metrics';
import { simulateLessonRuns } from './repeat-run-simulators';

const REPLAYS = 10;
const ALL_FORMS: readonly TableQuestionForm[] = [
  'direct',
  'find-factor-a',
  'find-factor-b',
  'div-link',
  'groups',
  'count-on',
];

/** Every B5 key at box 2; each table fact has already shown every form. */
function b5AtBox2(): Record<FactKey, FactStat> {
  const stats = syntheticStats(plannableKeys(5));
  for (const [key, stat] of Object.entries(stats)) {
    stat.box = 2;
    if (!key.startsWith('sk:')) stat.seen = ALL_FORMS.map((f) => tableFormFingerprint(key, f));
  }
  return stats;
}

/** Per run (from the second): distinct items of `group` the run before also had. */
function groupOverlap(rs: readonly RunRecord[], group: string): number[] {
  return rs.slice(1).map((r, i) => {
    const before = new Set(rs[i]?.items ?? []);
    return new Set(r.items.filter((s) => mathGroupOf(s) === group && before.has(s))).size;
  });
}

const share = (r: RunRecord | undefined, group: string): number =>
  r?.items.filter((s) => mathGroupOf(s) === group).length ?? 0;

describe('replays avoid the last run (no-repeat phase 02)', () => {
  it('B5 at box 2, every form already seen: no run repeats a (fact, form) of the run before', () => {
    const rs = simulateLessonRuns(5, REPLAYS, { freshDraw: true, stats: b5AtBox2() });
    expect(rs.every((r) => r.items.length === 10)).toBe(true);
    expect(rs.map((r) => r.overlapWithLastRun)).toEqual(rs.map(() => 0));
  });

  it('B13 (two skills, pools of 100+) with its seen pushed out elsewhere: nothing comes back', () => {
    const rs = simulateLessonRuns(13, REPLAYS, { freshDraw: { seenKept: 0 } });
    expect(rs.map((r) => r.overlapWithLastRun)).toEqual(rs.map(() => 0));
  });

  it('B68 money-recognize (pool 4, 2 a run): overlap with the run before ≤ forced', () => {
    const group = 'money-recognize|t1';
    const rs = simulateLessonRuns(68, REPLAYS, { freshDraw: true });
    const pool = skillPool(group);
    const forced = rs
      .slice(1)
      .map((r, i) => forcedOverlap(pool, share(r, group), share(rs[i], group)));
    expect(share(rs[0], group)).toBe(2);
    const overlap = groupOverlap(rs, group);
    overlap.forEach((n, i) => {
      expect(n, `run ${i + 2}`).toBeLessThanOrEqual(forced[i] ?? 0);
    });
  });
});
