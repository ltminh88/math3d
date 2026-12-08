// Milo's bridge questions steer off the previous Milo run, through the real
// wiring: nextQuizQuestion begins the run, draws around it and records each
// shown question. Seeded Math.random (installed before the fresh import, so
// the planner captures it) keeps the two runs deterministic.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import {
  createQuizPlanner,
  type PlannerContext,
  quizFactPool,
} from '../quiz/learning-quiz-adapter';
import type { GameStore } from '../store/game-store';

const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ showToast }));

async function freshMiloSync(seed: number) {
  vi.spyOn(Math, 'random').mockImplementation(mulberry32(seed));
  vi.resetModules();
  const [sync, { gameState }, { openGameStore }, memory] = await Promise.all([
    import('./progress-sync'),
    import('./game-state'),
    import('../store/game-store'),
    import('../store/memory-database'),
  ]);
  const { createMemoryGameDb } = memory;
  const store: GameStore = await openGameStore({ db: createMemoryGameDb() });
  return { sync, gameState, store };
}

afterEach(() => {
  vi.restoreAllMocks();
});

/** The child has met every table fact once, so the pool the fallback can draw from is big enough. */
async function seedMetFacts(
  sync: Awaited<ReturnType<typeof freshMiloSync>>['sync'],
): Promise<void> {
  const { pool } = quizFactPool(0);
  for (const key of pool) {
    const outcome: QuestionOutcome = {
      factKey: key,
      ms: 1200,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
    };
    sync.recordQuizQuestion(outcome, { xp: 10, coins: 5 });
  }
  await sync.flushProgress();
}

describe('nextQuizQuestion (Milo bridge)', () => {
  it('two consecutive Milo runs do not repeat the previous run', async () => {
    const { sync, gameState, store } = await freshMiloSync(7);
    sync.connectStore(store);
    gameState.quizMode = 'practice';
    await seedMetFacts(sync);
    gameState.progress.table = 0;
    const run = () => {
      let last = '';
      const keys: string[] = [];
      for (let i = 0; i < 6; i++) {
        const q = sync.nextQuizQuestion('bridge', last);
        keys.push(q.factKey);
        last = q.factKey;
      }
      return keys;
    };
    const first = run();
    const second = run();
    expect(second.filter((k) => first.includes(k))).toEqual([]);
    store.close();
  });

  it('a new child first run draws exactly as with no avoid', async () => {
    const { sync, gameState, store } = await freshMiloSync(7);
    sync.connectStore(store);
    gameState.progress.table = 0;
    const keys: string[] = [];
    const options: unknown[] = [];
    let last = '';
    for (let i = 0; i < 6; i++) {
      const q = sync.nextQuizQuestion('bridge', last);
      keys.push(q.factKey);
      options.push(q.options);
      last = q.factKey;
    }
    const ref = createQuizPlanner(mulberry32(7));
    const refCtx: PlannerContext = { mode: 'bridge', table: 0, stats: {}, sessionNo: 1 };
    let refLast = '';
    for (let i = 0; i < 6; i++) {
      const q = ref.next(refCtx, refLast);
      expect(q.factKey).toBe(keys[i]);
      expect(q.options).toEqual(options[i]);
      refLast = q.factKey;
    }
    store.close();
  });

  it('a third run steers off the second run', async () => {
    const { sync, gameState, store } = await freshMiloSync(7);
    sync.connectStore(store);
    gameState.quizMode = 'practice';
    await seedMetFacts(sync);
    gameState.progress.table = 0;
    const run = () => {
      let last = '';
      const keys: string[] = [];
      for (let i = 0; i < 6; i++) {
        const q = sync.nextQuizQuestion('bridge', last);
        keys.push(q.factKey);
        last = q.factKey;
      }
      return keys;
    };
    const first = run();
    const second = run();
    const third = run();
    expect(second.filter((k) => first.includes(k))).toEqual([]);
    expect(third.filter((k) => second.includes(k))).toEqual([]);
    store.close();
  });
});
