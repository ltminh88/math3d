// Milo's bridge questions steer off the previous Milo run: two consecutive
// runs (same seeded rng, pool big enough) must not repeat a question, and a
// pool with nothing fresh draws exactly as with no avoid (same question,
// same rng) — the avoid spends no rng.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import { createLastRunItems } from '../learning/last-run-items';
import type { FactStat } from '../learning/learning-types';
import { mulberry32 } from '../learning/seeded-rng';
import { createQuizPlanner, type PlannerContext, quizFactPool } from './learning-quiz-adapter';
import { tableFormFingerprint } from './table-question-forms';

const stats: Record<FactKey, FactStat | undefined> = {};
const miloFp = (key: FactKey): number => tableFormFingerprint(key, 'direct');

/** One Milo run of `n` bridge questions through the planner, recording each. */
function miloRun(
  planner: ReturnType<typeof createQuizPlanner>,
  items: ReturnType<typeof createLastRunItems>,
  table: number,
  n: number,
): FactKey[] {
  const run = items.begin('test:milo');
  const shown: number[] = [];
  const ctx: PlannerContext = { mode: 'bridge', table, stats, sessionNo: 1 };
  let last = '';
  const keys: FactKey[] = [];
  for (let i = 0; i < n; i++) {
    const q = planner.next({ ...ctx, avoid: [...run.previous, ...shown] }, last);
    keys.push(q.factKey);
    const fp = miloFp(q.factKey);
    shown.push(fp);
    run.record(fp);
    last = q.factKey;
  }
  return keys;
}

describe('createQuizPlanner with Milo avoid', () => {
  it('two consecutive Milo runs do not repeat when the pool is big enough', () => {
    const items = createLastRunItems(null);
    const planner = createQuizPlanner(mulberry32(7));
    const first = miloRun(planner, items, 0, 6);
    const second = miloRun(planner, items, 0, 6);
    expect(first).toHaveLength(6);
    expect(second).toHaveLength(6);
    expect(second.filter((k) => first.includes(k))).toEqual([]);
  });

  it('a fully avoided pool draws exactly as with no avoid', () => {
    const ctx: PlannerContext = { mode: 'bridge', table: 3, stats, sessionNo: 1 };
    const { pool } = quizFactPool(3);
    const all = pool.map(miloFp);
    const a = createQuizPlanner(mulberry32(11));
    const b = createQuizPlanner(mulberry32(11));
    let lastA = '';
    let lastB = '';
    for (let i = 0; i < 10; i++) {
      const qa = a.next(ctx, lastA);
      const qb = b.next(ctx, lastB);
      expect(qa.factKey).toBe(qb.factKey);
      lastA = qa.factKey;
      lastB = qb.factKey;
    }
    const withAvoid = a.next({ ...ctx, avoid: all }, lastA);
    const without = b.next(ctx, lastB);
    expect(withAvoid.factKey).toBe(without.factKey);
    expect(withAvoid.options).toEqual(without.options);
  });
});
