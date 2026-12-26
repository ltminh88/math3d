// A second window opened while a run is still being played waits a moment for the first one to let
// go of it. What it writes then is the record as it stands at that time: the first window may have
// added the last answer while this one was waiting.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type SessionResult } from '../learning/session-recorder';
import { openGameStore } from '../store/game-store';
import type { GameStore } from '../store/game-store-api';
import { RUNS_IN_HAND_STORAGE_KEY, runsInHand } from './run-in-hand';
import { writeRunsLeftBehind } from './runs-left-behind';

let databases = 0;
let runs = 0;
let store: GameStore;

/** A daily set as it is kept after its first answer, and after its last one. */
function playedSet(profileId: string): [SessionResult, SessionResult] {
  const batchId = `set-${++runs}`;
  const after = (facts: readonly ('sk:pattern-add' | 'sk:pattern-sub')[]): SessionResult => {
    const recorder = createSessionRecorder({
      profileId,
      levelId: 'bridge',
      sessionNo: 1,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => batchId,
    });
    for (const factKey of facts)
      recorder.recordQuestion({
        factKey,
        ms: 2000,
        correct: true,
        firstTry: true,
        usedHint: false,
        wrongAnswers: [],
      });
    return recorder.finish(false);
  };
  return [after(['sk:pattern-add']), after(['sk:pattern-add', 'sk:pattern-sub'])];
}

const stored = new Map<string, string>();
const keep = (run: SessionResult | null, finish?: { dailyDay: number }): void => {
  const record = run ? { [run.delta.batchId]: finish ? { ...run, finish } : run } : {};
  stored.set(RUNS_IN_HAND_STORAGE_KEY, JSON.stringify(record));
};

/** The other window plays `run` until the returned function is called. */
async function playElsewhere(run: SessionResult): Promise<() => void> {
  let letGo = () => {};
  const over = new Promise<void>((resolve) => {
    letGo = resolve;
  });
  await new Promise<void>((held) => {
    void navigator.locks.request(`math3d.run.${run.delta.batchId}`, () => {
      held();
      return over;
    });
  });
  return letGo;
}

beforeEach(async () => {
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
  store = await openGameStore({ dbName: `newest-copy-${++databases}` });
});
afterEach(() => {
  store.close();
  vi.unstubAllGlobals();
});

describe('a run let go of while this window waited for it', () => {
  it('is written with its last answer and its day', async () => {
    const [one, both] = playedSet(store.getSnapshot().profile.id);
    keep(one);
    const letGo = await playElsewhere(one);
    const writing = writeRunsLeftBehind(store);
    await new Promise((resolve) => setTimeout(resolve, 50));
    keep(both, { dailyDay: 20345 });
    letGo();
    await writing;
    const { factStats, daily, wallet } = store.getSnapshot();
    expect(Object.keys(factStats).sort()).toEqual(['sk:pattern-add', 'sk:pattern-sub']);
    expect(daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
    expect(wallet.coins).toBe(20); // 5 for each answer, 10 for the day
    expect(runsInHand()).toEqual([]);
  });

  it('is not paid again when its own window has written it, and this one shows it', async () => {
    const [one, both] = playedSet(store.getSnapshot().profile.id);
    keep(one);
    const letGo = await playElsewhere(one);
    const writing = writeRunsLeftBehind(store);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const itsWindow = await openGameStore({ dbName: `newest-copy-${databases}` });
    await itsWindow.commitSession(both.delta, both.local);
    keep(null);
    letGo();
    await writing;
    for (const { getSnapshot } of [itsWindow, store]) {
      const { factStats, sessionCount, wallet } = getSnapshot();
      expect(Object.keys(factStats).sort()).toEqual(['sk:pattern-add', 'sk:pattern-sub']);
      expect(sessionCount).toBe(1);
      expect(wallet.coins).toBe(10);
    }
    itsWindow.close();
  });
});
