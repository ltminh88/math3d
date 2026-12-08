// Milo's bridge questions steer off the previous Milo run, through the real
// wiring: nextQuizQuestion begins the run, draws around it and records each
// shown question. Seeded Math.random (installed before the fresh import, so
// the planner captures it) keeps the two runs deterministic.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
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

describe('nextQuizQuestion (Milo bridge)', () => {
  it('two consecutive Milo runs do not repeat the previous run', async () => {
    const { sync, gameState, store } = await freshMiloSync(7);
    sync.connectStore(store);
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
});
