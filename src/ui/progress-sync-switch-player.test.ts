// "Đổi người chơi": pending answers belong to the child who gave them, so they are committed to
// that child before the switch; when they cannot be saved the switch is refused.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store';

const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ showToast }));

const reward = { xp: 10, coins: 5 };
const outcome = (factKey: string): QuestionOutcome => ({
  factKey,
  ms: 1200,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
});

async function fresh() {
  vi.resetModules();
  const [sync, { gameState }, { openGameStore }, { createMemoryGameDb }] = await Promise.all([
    import('./progress-sync'),
    import('./game-state'),
    import('../store/game-store'),
    import('../store/memory-database'),
  ]);
  const store = await openGameStore({ db: createMemoryGameDb() });
  const [minh, linh] = await store.listProfiles();
  if (!minh || !linh) throw new Error('roster missing');
  return { sync, gameState, store, minh: minh.id, linh: linh.id };
}

beforeEach(() => {
  showToast.mockClear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('switchPlayer', () => {
  it('commits pending answers to the current child, then shows the other child', async () => {
    const { sync, gameState, store, minh, linh } = await fresh();
    sync.connectStore(store);
    gameState.quizMode = 'practice';
    sync.recordQuizQuestion(outcome('mul:2x3'), reward);
    gameState.progress.coins += reward.coins;

    expect(await sync.switchPlayer(linh)).toBe(true);
    expect(store.getSnapshot().profile.id).toBe(linh);
    expect(gameState.progress.coins).toBe(0);
    expect(sync.factCountsView()).toEqual({});

    expect(await sync.switchPlayer(minh)).toBe(true);
    expect(gameState.progress.coins).toBe(5);
    expect(store.getSnapshot().factStats['mul:2x3']).toMatchObject({ attempts: 1, correct: 1 });
    store.close();
  });

  it('is refused, view and active child unchanged, when pending answers cannot be saved', async () => {
    const { sync, gameState, store, minh, linh } = await fresh();
    const failing: GameStore = {
      ...store,
      commitSession: () => Promise.reject(new Error('transient: disk full')),
    };
    sync.connectStore(failing);
    gameState.quizMode = 'practice';
    sync.recordQuizQuestion(outcome('mul:2x3'), reward);
    gameState.progress.coins += reward.coins;

    expect(await sync.switchPlayer(linh)).toBe(false);
    expect(store.getSnapshot().profile.id).toBe(minh);
    expect(gameState.progress.coins).toBe(5);
    expect(sync.factCountsView()['mul:2x3']).toEqual({ attempts: 1, correct: 1 });
    store.close();
  });
});
