// A run answered to its end is written in two steps: its answers, then what finishing it is worth
// (the day of the daily set). Its kept record used to go with the answers, so a page that went away
// between the two, or a day that could not be written, lost the day and its 10 coins for good.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type SessionResult } from '../learning/session-recorder';
import { openGameStore } from '../store/game-store';
import type { GameStore } from '../store/game-store-api';
import { PendingSessionCommits } from './pending-session-commits';
import { keepRunInHand, runsInHand } from './run-in-hand';

let databases = 0;
let runs = 0;

function answered(profileId: string): SessionResult {
  const recorder = createSessionRecorder({
    profileId,
    levelId: 'bridge',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => `run-${++runs}`,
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

let store: GameStore;
let session: SessionResult;
beforeEach(async () => {
  const stored = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
  store = await openGameStore({ dbName: `finish-first-${++databases}` });
  session = answered(store.getSnapshot().profile.id);
  keepRunInHand(session, { dailyDay: 20345 });
});
afterEach(() => {
  store.close();
  vi.unstubAllGlobals();
});

describe('the kept record of a run answered to its end', () => {
  it('is still there while the finish is being counted, and gone after it', async () => {
    const commits = new PendingSessionCommits();
    const seen: number[] = [];
    commits.push({
      session,
      finish: async (s) => {
        seen.push(runsInHand().length);
        await s.commitDailyRun(20345);
      },
    });
    await commits.commitAll(store);
    expect(seen).toEqual([1]);
    expect(runsInHand()).toEqual([]);
    expect(store.getSnapshot().wallet.coins).toBe(15); // 5 for the answer, 10 for the day
  });

  it('stays when the finish cannot be written, and the next try pays everything once', async () => {
    const commits = new PendingSessionCommits();
    let tries = 0;
    commits.push({
      session,
      finish: async (s) => {
        tries++;
        if (tries === 1) throw new Error('the disk is full');
        await s.commitDailyRun(20345);
      },
    });
    await expect(commits.commitAll(store)).rejects.toThrow('the disk is full');
    expect(runsInHand()).toHaveLength(1);
    expect(commits.deltas()).toHaveLength(1);
    await commits.commitAll(store);
    expect(tries).toBe(2);
    expect(runsInHand()).toEqual([]);
    expect(store.getSnapshot().wallet.coins).toBe(15);
    expect(store.getSnapshot().daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
  });
});
