// A child's first bridge run (fresh table, no previous run) asks six different facts: the bridge
// plan holds six different facts, so the run never repeats one inside the run. A second run
// steers off the first when the pool still has fresh facts; due facts come back before new ones;
// a fresh child learns one table at a time; practice keeps its own ten-fact plan.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import { createLastRunItems } from '../learning/last-run-items';
import type { FactStat } from '../learning/learning-types';
import { mulberry32 } from '../learning/seeded-rng';
import {
  BRIDGE_MAX_NEW_PER_SESSION,
  BRIDGE_SESSION_LENGTH,
  planSession,
} from '../learning/session-planner';
import { createQuizPlanner, quizFactPool } from './learning-quiz-adapter';
import { createMiloBridgeRun } from './milo-bridge-run';

/** A minimal fact stat: `attempts` marks the fact introduced (Leitner). */
const stat = (attempts: number, box = 1, lastSeenSession = 1): FactStat => ({
  attempts,
  correct: attempts,
  totalMs: attempts * 1000,
  box,
  lastSeenSession,
  lastSeenAt: 1,
  streak: 1,
  fluent: false,
  errs: [],
  seen: [],
});

/** Consecutive bridge runs of six questions through the real Milo run. */
function bridgeRuns(
  seed: number,
  runs: number,
  opts: {
    table?: number;
    stats?: Record<FactKey, FactStat | undefined>;
    sessionNo?: number;
  } = {},
): FactKey[][] {
  const table = opts.table ?? 2;
  const stats = opts.stats ?? {};
  const sessionNo = opts.sessionNo ?? 1;
  const items = createLastRunItems(null);
  const planner = createQuizPlanner(mulberry32(seed));
  const milo = createMiloBridgeRun(items);
  const out: FactKey[][] = [];
  for (let r = 0; r < runs; r++) {
    milo.beginIfNeeded('probe', true);
    const keys: FactKey[] = [];
    let last = '';
    for (let i = 0; i < 6; i++) {
      const q = planner.next(
        {
          mode: 'bridge',
          table,
          stats,
          sessionNo,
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
    for (let seed = 1; seed <= 100; seed++) {
      for (const run of bridgeRuns(seed, 3)) {
        expect(new Set(run).size).toBe(6);
      }
    }
  });

  it('a second run asks fresh facts when the pool still has some', () => {
    // The child has met every fact, so the pool the fallback can draw from is big enough.
    const richStats: Record<FactKey, FactStat | undefined> = {};
    for (const k of quizFactPool(0).pool) richStats[k] = stat(1);
    for (let seed = 1; seed <= 100; seed++) {
      const [first, second] = bridgeRuns(seed, 2, { table: 0, stats: richStats });
      expect(first).toHaveLength(6);
      expect(second).toHaveLength(6);
      expect(second?.filter((k) => first?.includes(k))).toEqual([]);
    }
  });

  it('due facts come back before new ones', () => {
    const dueStats: Record<FactKey, FactStat | undefined> = {
      'mul:2x3': stat(2, 1, 0),
      'mul:2x7': stat(2, 1, 0),
    };
    for (let seed = 1; seed <= 20; seed++) {
      const [first] = bridgeRuns(seed, 1, { stats: dueStats });
      expect(first).toContain('mul:2x3');
      expect(first).toContain('mul:2x7');
    }
    const dueKeys = ['mul:2x3', 'mul:2x4', 'mul:2x7', 'mul:2x8'] as FactKey[];
    const fourDue: Record<FactKey, FactStat | undefined> = {
      'mul:2x3': stat(2, 1, 0),
      'mul:2x4': stat(2, 1, 0),
      'mul:2x7': stat(2, 1, 0),
      'mul:2x8': stat(2, 1, 0),
    };
    for (let seed = 1; seed <= 20; seed++) {
      const [first] = bridgeRuns(seed, 1, { stats: fourDue });
      // Four due facts fill four of the six slots; the other two are new.
      expect(first?.filter((k) => dueKeys.includes(k))).toHaveLength(4);
      for (const k of dueKeys) expect(first).toContain(k);
    }
  });

  it('a fresh child learns one table at a time', () => {
    // The table-2 pool holds mul:1x2 (2 x 1) too, so membership — not a prefix — is the check.
    const table2 = quizFactPool(2).pool;
    for (let seed = 1; seed <= 20; seed++) {
      const [first] = bridgeRuns(seed, 1, { table: 0 });
      expect(first?.every((k) => table2.includes(k))).toBe(true);
    }
  });

  it('practice still walks ten-fact plans with three new facts', () => {
    // The bridge override never reaches practice: six practice questions come from a
    // ten-slot plan holding three new facts, so at most three distinct facts show up.
    // (A replan cannot happen inside the first six questions: the plan holds ten slots
    // over three facts, so the remaining slots can never all equal the last key.)
    for (let seed = 1; seed <= 20; seed++) {
      const planner = createQuizPlanner(mulberry32(seed));
      const keys: FactKey[] = [];
      let last = '';
      for (let i = 0; i < 6; i++) {
        const q = planner.next({ mode: 'practice', table: 2, stats: {}, sessionNo: 1 }, last);
        keys.push(q.factKey);
        last = q.factKey;
      }
      expect(new Set(keys).size).toBeLessThanOrEqual(3);
    }
    // At the plan level: the defaults stay ten slots / three new facts, while the bridge
    // override is six slots / six new facts.
    for (let seed = 1; seed <= 20; seed++) {
      const { pool, tables } = quizFactPool(2);
      const plain = planSession({ stats: {}, pool, tables, sessionNo: 1, rng: mulberry32(seed) });
      expect(plain).toHaveLength(10);
      expect(new Set(plain).size).toBe(3);
      const bridge = planSession({
        stats: {},
        pool,
        tables,
        sessionNo: 1,
        rng: mulberry32(seed),
        length: BRIDGE_SESSION_LENGTH,
        maxNew: BRIDGE_MAX_NEW_PER_SESSION,
      });
      expect(bridge).toHaveLength(6);
      expect(new Set(bridge).size).toBe(6);
    }
  });
});
