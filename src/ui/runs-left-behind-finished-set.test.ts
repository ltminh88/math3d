// A daily set answered to its end, then the page closed before the finish
// could count it: the next start counts that day (not the reopening day),
// once. The same for a finished quick check and its stamp.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type SessionResult } from '../learning/session-recorder';
import { appSettings } from '../store/app-settings';
import { openGameStore } from '../store/game-store';
import type { GameStore } from '../store/game-store-api';
import { quickCheckStateOf } from '../store/quick-check-per-profile';
import { keepRunInHand, RUNS_IN_HAND_STORAGE_KEY, runsInHand } from './run-in-hand';
import { writeRunsLeftBehind } from './runs-left-behind';

let databases = 0;
let runs = 0;
const open = (): Promise<GameStore> => openGameStore({ dbName: `finished-set-${++databases}` });

/** One daily question answered right: 5 coins in the batch, finish reward apart. */
function dailyRun(profileId: string): SessionResult {
  const recorder = createSessionRecorder({
    profileId,
    levelId: 'bridge',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => `daily-${++runs}`,
  });
  recorder.recordQuestion({
    factKey: 'sk:pattern-add',
    ms: 2000,
    correct: true,
    firstTry: true,
    usedHint: false,
    wrongAnswers: [],
  });
  return recorder.finish(false);
}

/** The page is gone: only the kept record is left, as keepRunInHand wrote it. */
function leaveBehind(session: SessionResult, finish?: unknown): void {
  const kept = JSON.parse(localStorage.getItem(RUNS_IN_HAND_STORAGE_KEY) ?? '{}');
  kept[session.delta.batchId] = finish ? { ...session, finish } : session;
  localStorage.setItem(RUNS_IN_HAND_STORAGE_KEY, JSON.stringify(kept));
}

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a finished daily set left behind', () => {
  it('counts its own day when reopened the same day', async () => {
    const store = await open();
    leaveBehind(dailyRun(store.getSnapshot().profile.id), { dailyDay: 20345 });
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
    expect(store.getSnapshot().wallet.coins).toBe(15); // 5 for the answer, 10 for finishing
    expect(runsInHand()).toEqual([]);
    store.close();
  });

  it('counts its own day when reopened the next day, keeping the streak', async () => {
    const store = await open();
    await store.commitDailyRun(20344);
    leaveBehind(dailyRun(store.getSnapshot().profile.id), { dailyDay: 20345 });
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().daily).toEqual({ lastDailyDay: 20345, dailyStreak: 2 });
    store.close();
  });

  it('does not count a day that was already counted', async () => {
    const store = await open();
    await store.commitDailyRun(20345);
    const coins = store.getSnapshot().wallet.coins;
    leaveBehind(dailyRun(store.getSnapshot().profile.id), { dailyDay: 20345 });
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
    expect(store.getSnapshot().wallet.coins).toBe(coins + 5); // the answer only
    store.close();
  });

  it('is counted and paid once when two windows start together, and both show it', async () => {
    const dbName = `finished-set-${++databases}`;
    const windows = [await openGameStore({ dbName }), await openGameStore({ dbName })];
    const child = windows[0]?.getSnapshot().profile.id ?? '';
    leaveBehind(dailyRun(child), { dailyDay: 20345 });
    await Promise.all(windows.map(writeRunsLeftBehind));
    for (const store of windows) {
      expect(store.getSnapshot().wallet.coins).toBe(15); // 5 for the answer, 10 for finishing
      expect(store.getSnapshot().daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
      store.close();
    }
    expect(runsInHand()).toEqual([]);
  });

  it('does not count a set left one question short', async () => {
    const store = await open();
    leaveBehind(dailyRun(store.getSnapshot().profile.id));
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().daily?.lastDailyDay ?? 0).toBe(0);
    expect(store.getSnapshot().wallet.coins).toBe(5);
    store.close();
  });

  it('stays kept until its day is counted, should the page go away again', async () => {
    const store = await open();
    leaveBehind(dailyRun(store.getSnapshot().profile.id), { dailyDay: 20345 });
    const count = vi.spyOn(store, 'commitDailyRun').mockReturnValue(new Promise(() => {}));
    void writeRunsLeftBehind(store);
    await vi.waitFor(() => expect(count).toHaveBeenCalledWith(20345));
    expect(runsInHand()).toHaveLength(1);
    store.close();
  });

  it('keepRunInHand remembers the finished day with the answers', async () => {
    const store = await open();
    keepRunInHand(dailyRun(store.getSnapshot().profile.id), { dailyDay: 20345 });
    // The page that played it is gone; only its record remains.
    const kept = JSON.parse(localStorage.getItem(RUNS_IN_HAND_STORAGE_KEY) ?? '{}');
    expect(Object.values(kept)[0]).toMatchObject({ finish: { dailyDay: 20345 } });
    store.close();
  });
});

describe('a finished quick check left behind', () => {
  it('stamps when it was done and keeps its pending probes', async () => {
    const store = await open();
    const profile = store.getSnapshot().profile;
    leaveBehind(dailyRun(profile.id), { quickCheckAt: 123456, pending: ['add-carry'] });
    await writeRunsLeftBehind(store);
    expect(quickCheckStateOf(appSettings.get(), profile)).toEqual({
      at: 123456,
      pending: ['add-carry'],
    });
    expect(runsInHand()).toEqual([]);
    store.close();
  });
});
