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
import { pickMiloQuestion } from './milo-bridge-pick';
import { tableFormFingerprint } from './table-question-forms';

const stats: Record<FactKey, FactStat | undefined> = {};
const miloFp = (key: FactKey): number => tableFormFingerprint(key, 'direct');

/** A minimal fact stat: `attempts` marks the fact introduced (Leitner). */
const stat = (attempts: number, seen: number[] = []): FactStat => ({
  attempts,
  correct: attempts,
  totalMs: attempts * 1000,
  box: 1,
  lastSeenSession: 1,
  lastSeenAt: 1,
  streak: 1,
  fluent: false,
  errs: [],
  seen,
});

/** One Milo run of `n` bridge questions through the planner, recording each. */
function miloRun(
  planner: ReturnType<typeof createQuizPlanner>,
  items: ReturnType<typeof createLastRunItems>,
  table: number,
  n: number,
  runStats: Record<FactKey, FactStat | undefined> = stats,
): FactKey[] {
  const run = items.begin('test:milo');
  const shown: number[] = [];
  const ctx: PlannerContext = { mode: 'bridge', table, stats: runStats, sessionNo: 1 };
  let last = '';
  const keys: FactKey[] = [];
  for (let i = 0; i < n; i++) {
    const q = planner.next(
      {
        ...ctx,
        avoid: run.previous.length > 0 ? [...run.previous] : undefined,
        shown: [...shown],
      },
      last,
    );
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
    // The child has met every fact, so the pool the fallback can draw from
    // is big enough; with nothing met yet there would be nothing to steer to.
    const richStats: Record<FactKey, FactStat | undefined> = {};
    for (const k of quizFactPool(0).pool) richStats[k] = stat(1);
    const first = miloRun(planner, items, 0, 6, richStats);
    const second = miloRun(planner, items, 0, 6, richStats);
    expect(first).toHaveLength(6);
    expect(second).toHaveLength(6);
    expect(second.filter((k) => first.includes(k))).toEqual([]);
  });

  it('a fully avoided pool falls back to the oldest, deterministically', () => {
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
    const first = a.next({ ...ctx, avoid: all }, lastA);
    const second = b.next({ ...ctx, avoid: all }, lastB);
    expect(first.factKey).toBe(second.factKey);
    expect(first.options).toEqual(second.options);
  });

  it('the pool fallback only draws facts the child has met', () => {
    const plan = ['mul:2x2', 'mul:2x3', 'mul:2x4', 'mul:2x5', 'mul:2x6', 'mul:2x7'] as FactKey[];
    const met = ['mul:3x3', 'mul:3x4', 'mul:4x4'] as FactKey[];
    const unmet = ['mul:8x3', 'mul:8x4', 'mul:9x9'] as FactKey[];
    const pool = [...plan, ...met, ...unmet];
    const seenStats: Record<FactKey, FactStat | undefined> = {};
    for (const k of met) seenStats[k] = stat(2, [miloFp(k)]);
    const picked = pickMiloQuestion([...plan], '', seenStats, plan.map(miloFp), [], pool);
    expect(met).toContain(picked);
  });

  it('when every planned fact is avoided, the oldest comes back first', () => {
    const plan = ['mul:2x2', 'mul:2x3', 'mul:2x4'] as FactKey[];
    const picked = pickMiloQuestion(
      [...plan],
      '',
      {},
      [miloFp('mul:2x3'), miloFp('mul:2x2'), miloFp('mul:2x4')],
      [miloFp('mul:2x2')],
      [...plan],
    );
    expect(picked).toBe('mul:2x3');
  });

  it('the pool fallback picks the met fact with no seen record first', () => {
    const plan = ['mul:2x2'] as FactKey[];
    const pool = ['mul:2x2', 'mul:3x3', 'mul:4x4'] as FactKey[];
    const runStats: Record<FactKey, FactStat | undefined> = {
      'mul:3x3': stat(1, [miloFp('mul:3x3')]),
      'mul:4x4': stat(1, []),
    };
    const picked = pickMiloQuestion([...plan], '', runStats, [miloFp('mul:2x2')], [], pool);
    expect(picked).toBe('mul:4x4');
  });

  it('a fact shown this run loses to a met pool fact, then to a previous-run fact', () => {
    const plan = ['mul:2x2', 'mul:2x3'] as FactKey[];
    const pool = [...plan, 'mul:4x4'] as FactKey[];
    const runStats: Record<FactKey, FactStat | undefined> = {
      'mul:2x2': stat(1, [miloFp('mul:2x2')]),
      'mul:2x3': stat(1, [miloFp('mul:2x3')]),
      'mul:4x4': stat(1, [miloFp('mul:4x4')]),
    };
    const avoid = [miloFp('mul:2x3')];
    const shown: number[] = [miloFp('mul:2x2')];
    const first = pickMiloQuestion([...plan], '', runStats, avoid, shown, pool);
    expect(first).toBe('mul:4x4');
    shown.push(miloFp(first));
    const second = pickMiloQuestion([...plan], '', runStats, avoid, shown, pool);
    expect(second).toBe('mul:2x3');
  });

  it('a third run steers off the second run only', () => {
    const pool12 = [
      'mul:2x2',
      'mul:2x3',
      'mul:2x4',
      'mul:2x5',
      'mul:2x6',
      'mul:2x7',
      'mul:2x8',
      'mul:2x9',
      'mul:3x3',
      'mul:3x4',
      'mul:3x5',
      'mul:3x6',
    ] as FactKey[];
    const drawRun = (avoid: readonly number[] | undefined): FactKey[] => {
      const plan = [...pool12];
      const shown: number[] = [];
      const keys: FactKey[] = [];
      let last = '';
      for (let i = 0; i < 6; i++) {
        const k = pickMiloQuestion(plan, last, {}, avoid, shown, pool12);
        keys.push(k);
        shown.push(miloFp(k));
        last = k;
      }
      return keys;
    };
    const first = drawRun(undefined);
    const second = drawRun(first.map(miloFp));
    const third = drawRun(second.map(miloFp));
    expect(second.filter((k) => first.includes(k))).toEqual([]);
    expect(third.filter((k) => second.includes(k))).toEqual([]);
    expect([...third].sort()).toEqual([...first].sort());
  });
});
