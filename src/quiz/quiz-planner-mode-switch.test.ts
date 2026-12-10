// One shared planner serves the book and the bridge, so a plan started in one mode must not
// leak into the other: switching modes plans fresh for the new mode. A practice plan left
// over would repeat three facts on the bridge; a bridge plan left over would push six new
// facts into the first practice questions.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import { createLastRunItems } from '../learning/last-run-items';
import { mulberry32 } from '../learning/seeded-rng';
import { createQuizPlanner } from './learning-quiz-adapter';
import { createMiloBridgeRun } from './milo-bridge-run';

/** Bridge run of six questions through the real Milo run, on a fresh table. */
function bridgeQuestions(
  planner: ReturnType<typeof createQuizPlanner>,
  count: number,
  last: string,
): { keys: FactKey[]; last: string } {
  const milo = createMiloBridgeRun(createLastRunItems(null));
  milo.beginIfNeeded('probe', true);
  const keys: FactKey[] = [];
  for (let i = 0; i < count; i++) {
    const q = planner.next(
      {
        mode: 'bridge',
        table: 2,
        stats: {},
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
  return { keys, last };
}

describe('planner mode switch', () => {
  it('practice then bridge still asks six different facts', () => {
    for (const practiceCount of [1, 2, 5]) {
      for (let seed = 1; seed <= 100; seed++) {
        const planner = createQuizPlanner(mulberry32(seed));
        let last = '';
        for (let i = 0; i < practiceCount; i++) {
          const q = planner.next({ mode: 'practice', table: 2, stats: {}, sessionNo: 1 }, last);
          last = q.factKey;
        }
        const { keys } = bridgeQuestions(planner, 6, last);
        expect(new Set(keys).size, `seed ${seed} after ${practiceCount} practice`).toBe(6);
      }
    }
  });

  it('bridge then practice keeps the first practice questions to three new facts', () => {
    for (const bridgeCount of [1, 2, 3]) {
      for (let seed = 1; seed <= 100; seed++) {
        const planner = createQuizPlanner(mulberry32(seed));
        const { last } = bridgeQuestions(planner, bridgeCount, '');
        const keys: FactKey[] = [];
        let lastKey = last;
        for (let i = 0; i < 6; i++) {
          const q = planner.next({ mode: 'practice', table: 2, stats: {}, sessionNo: 1 }, lastKey);
          keys.push(q.factKey);
          lastKey = q.factKey;
        }
        expect(new Set(keys).size, `seed ${seed} after ${bridgeCount} bridge`).toBeLessThanOrEqual(
          3,
        );
      }
    }
  });
});
