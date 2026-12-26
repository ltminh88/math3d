// VLM's quizzes write their answers in batches. Until a batch is written its answers lie on the
// device, and those a child left behind are written when that child plays again.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store-api';

vi.mock('./toast-and-persist', () => ({ showToast: vi.fn() }));

const reward = { xp: 10, coins: 5 };
const outcome = (factKey: string, correct = true): QuestionOutcome => ({
  factKey,
  ms: 1200,
  correct,
  firstTry: correct,
  usedHint: false,
  wrongAnswers: correct ? [] : [7],
});

let databases = 0;
/** The game as it stands after a start, with its two children. */
async function started() {
  vi.resetModules();
  const [sync, { gameState }, { openGameStore }, hand] = await Promise.all([
    import('./progress-sync'),
    import('./game-state'),
    import('../store/game-store'),
    import('./run-in-hand'),
  ]);
  const store: GameStore = await openGameStore({ dbName: `quiz-answers-${++databases}` });
  const [first, second] = await store.listProfiles();
  if (!first || !second) throw new Error('two children were expected');
  sync.connectStore(store);
  const kept = () => hand.runsInHand().map(({ delta }) => delta);
  return { sync, gameState, store, kept, hand, first: first.id, second: second.id };
}

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('answers to VLM', () => {
  it('to a times table lie on the device until their batch is written', async () => {
    const { sync, gameState, store, kept, first } = await started();
    gameState.quizMode = 'practice';
    for (const factKey of ['mul:2x3', 'mul:2x4']) sync.recordQuizQuestion(outcome(factKey), reward);
    expect(store.getSnapshot().factStats).toEqual({});
    expect(kept()).toMatchObject([
      { profileId: first, coins: 10, facts: { 'mul:2x3': { c: 1 }, 'mul:2x4': { c: 1 } } },
    ]);

    expect(await sync.flushProgress()).toBe(true);
    expect(store.getSnapshot().wallet.coins).toBe(10);
    expect(kept()).toEqual([]);
    store.close();
  });

  it('that cost a question on the bridge lie on the device too', async () => {
    const { sync, gameState, store, kept } = await started();
    gameState.quizMode = 'bridge';
    sync.recordQuizQuestion(outcome('mul:2x3', false), { xp: 0, coins: 0 });
    expect(kept()).toMatchObject([{ coins: 0, facts: { 'mul:2x3': { a: 1, c: 0 } } }]);
    store.close();
  });

  it('left behind by the other child are written when that child is chosen', async () => {
    const { sync, gameState, store, kept, hand, second } = await started();
    const recorder = createSessionRecorder({
      profileId: second,
      levelId: 'garden',
      sessionNo: 1,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => 'run-of-the-second-child',
    });
    recorder.recordQuestion(outcome('sk:pattern-add'));
    const run = recorder.finish(false);
    // Another page played it: this one never held its lock.
    localStorage.setItem(
      hand.RUNS_IN_HAND_STORAGE_KEY,
      JSON.stringify({ [run.delta.batchId]: run }),
    );

    expect(await sync.switchPlayer(second)).toBe(true);
    expect(gameState.progress).toMatchObject({ xp: 10, coins: 5 });
    expect(kept()).toEqual([]);
    store.close();
  });
});
