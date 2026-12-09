// A child's first bridge run (fresh table, no previous run) asks six different facts: the bridge
// plan holds at least six different facts, so the run never repeats one inside the run.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import { createLastRunItems } from '../learning/last-run-items';
import type { FactStat } from '../learning/learning-types';
import { mulberry32 } from '../learning/seeded-rng';
import { createQuizPlanner } from './learning-quiz-adapter';
import { createMiloBridgeRun } from './milo-bridge-run';

/** Consecutive bridge runs of six questions through the real Milo run, fresh table 2. */
function bridgeRuns(seed: number, runs: number): FactKey[][] {
  const items = createLastRunItems(null);
  const planner = createQuizPlanner(mulberry32(seed));
  const milo = createMiloBridgeRun(items);
  const stats: Record<FactKey, FactStat | undefined> = {};
  const out: FactKey[][] = [];
  for (let r = 0; r < runs; r++) {
    milo.beginIfNeeded('probe', true);
    const keys: FactKey[] = [];
    let last = '';
    for (let i = 0; i < 6; i++) {
      const q = planner.next(
        {
          mode: 'bridge',
          table: 2,
          stats,
          sessionNo: 1,
          avoid: milo.avoid,
          shown: [...milo.shown],
        },
        last,
      );
      keys.push(q.factKey);
      milo.record(q);
      last = q.factKey;
    }
    out.push(keys);
  }
  return out;
}

describe('first Milo bridge run', () => {
  it('asks six different table facts', () => {
    const [first] = bridgeRuns(7, 1);
    expect(first?.every((k) => k.startsWith('mul:'))).toBe(true);
    expect(new Set(first).size).toBe(6);
  });

  it('every run asks six different facts, across seeds', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const run of bridgeRuns(seed, 3)) {
        expect(new Set(run).size).toBe(6);
      }
    }
  });
});
