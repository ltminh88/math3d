// Two windows on one device, another child brought in by the other: what finishing a run is worth (the
// day with its 10 coins, the quick check's stamp) goes to the child who played it, or to nobody.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type SessionResult } from '../learning/session-recorder';
import { openGameStore } from '../store/game-store';
import { PendingSessionCommits } from './pending-session-commits';
import { keepRunInHand } from './run-in-hand';

function answered(profileId: string): SessionResult {
  const recorder = createSessionRecorder({
    profileId,
    levelId: 'bridge',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => 'run-of-the-first-child',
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

beforeEach(() => {
  const stored = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('a daily set finished after another window brought in another child', () => {
  it('counts for nobody else', async () => {
    const store = await openGameStore({ dbName: 'switched-while-playing' });
    const [first, second] = await store.listProfiles();
    const session = answered(first?.id ?? '');
    keepRunInHand(session, { dailyDay: 20345 });
    await store.switchProfile(second?.id ?? '');
    const commits = new PendingSessionCommits();
    commits.push({ session, finish: (s) => s.commitDailyRun(20345) });
    await commits.commitAll(store);
    const { profile, wallet, daily, sessionCount } = store.getSnapshot();
    expect(profile.id).toBe(second?.id);
    expect(wallet).toMatchObject({ xp: 0, coins: 0 });
    expect(daily?.lastDailyDay ?? 0).not.toBe(20345);
    expect(sessionCount).toBe(0);
    store.close();
  });
});
