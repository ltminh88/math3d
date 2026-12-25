// What the device cut short is written at the next start: once, to the child who played it.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type SessionResult } from '../learning/session-recorder';
import { LEVEL_COMPLETE_BONUS } from '../levels/shared/level-run-result';
import { InvalidDeltaError } from '../store/delta-validation';
import { openGameStore } from '../store/game-store';
import type { GameStore } from '../store/game-store-api';
import { createMemoryGameDb } from '../store/memory-database';
import { emptyProgressRecords } from '../store/profile-replacement';
import { keepRunInHand, RUNS_IN_HAND_STORAGE_KEY, runsInHand } from './run-in-hand';
import { savedRunsNote, writeRunsLeftBehind } from './runs-left-behind';

let databases = 0;
let runs = 0;
const open = (): Promise<GameStore> => openGameStore({ dbName: `left-behind-${++databases}` });
const activeId = (store: GameStore): string => store.getSnapshot().profile.id;

/** Two questions of the garden, right at the first try: 20 XP, 10 coins. */
function run(profileId: string, completed = false, coinKind?: 'E'): SessionResult {
  const recorder = createSessionRecorder({
    profileId,
    levelId: 'garden',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => `run-${++runs}`,
    coinKind,
  });
  for (const factKey of ['sk:pattern-add', 'sk:pattern-skip-count'])
    recorder.recordQuestion({
      factKey,
      ms: 2000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
    });
  return recorder.finish(completed);
}
/** The page that played `session` is gone: its record is all that is left. */
function leaveBehind(session: SessionResult): void {
  const kept = JSON.parse(localStorage.getItem(RUNS_IN_HAND_STORAGE_KEY) ?? '{}');
  kept[session.delta.batchId] = session;
  localStorage.setItem(RUNS_IN_HAND_STORAGE_KEY, JSON.stringify(kept));
}

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('runs left behind', () => {
  it('count and pay as if the child had left them by their button', async () => {
    const store = await open();
    leaveBehind(run(activeId(store)));
    await writeRunsLeftBehind(store);
    const { wallet, factStats, levelProgress, sessionCount } = store.getSnapshot();
    expect(wallet).toMatchObject({ xp: 20, coins: 10 });
    expect(factStats['sk:pattern-add']).toMatchObject({ attempts: 1, correct: 1 });
    expect(levelProgress.garden?.completedAt ?? 0).toBe(0);
    expect(sessionCount).toBe(1);
    expect(runsInHand()).toEqual([]);
    store.close();
  });

  it('pay once, also when the page had written the run just before it was closed', async () => {
    const store = await open();
    const session = run(activeId(store));
    await store.commitSession(session.delta, session.local);
    leaveBehind(session);
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().wallet).toMatchObject({ xp: 20, coins: 10 });
    expect(store.getSnapshot().sessionCount).toBe(1);
    expect(runsInHand()).toEqual([]);
    store.close();
  });

  it('keep the stage and its bonus when the last round had been played', async () => {
    const store = await open();
    leaveBehind(run(activeId(store), true));
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().wallet).toMatchObject({
      xp: 20 + LEVEL_COMPLETE_BONUS.xp,
      coins: 10 + LEVEL_COMPLETE_BONUS.coins,
    });
    expect(store.getSnapshot().levelProgress.garden?.completedAt ?? 0).toBeGreaterThan(0);
    store.close();
  });

  it('wait for the child who played them', async () => {
    const store = await open();
    const [first, second] = await store.listProfiles();
    leaveBehind(run(second?.id ?? ''));
    await writeRunsLeftBehind(store);
    expect(activeId(store)).toBe(first?.id);
    expect(store.getSnapshot().sessionCount).toBe(0);
    expect(runsInHand()).toHaveLength(1);

    await store.switchProfile(second?.id ?? '');
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().wallet).toMatchObject({ xp: 20, coins: 10 });
    expect(runsInHand()).toEqual([]);
    store.close();
  });

  it('are dropped with the progress they belonged to', async () => {
    const store = await open();
    leaveBehind(run(activeId(store)));
    await store.replaceProgress(emptyProgressRecords());
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().wallet).toMatchObject({ xp: 0, coins: 0 });
    expect(runsInHand()).toEqual([]);
    store.close();
  });

  it('stay for a later start when nothing can be saved now', async () => {
    const memory = await openGameStore({ db: createMemoryGameDb() });
    leaveBehind(run(activeId(memory)));
    await writeRunsLeftBehind(memory);
    expect(memory.getSnapshot().sessionCount).toBe(0);
    expect(runsInHand()).toHaveLength(1);

    const store = await open();
    stored.clear();
    leaveBehind(run(activeId(store)));
    const failing: GameStore = {
      ...store,
      persistent: true,
      getSnapshot: () => store.getSnapshot(),
      commitSession: () => Promise.reject(new Error('disk full')),
    };
    await writeRunsLeftBehind(failing);
    expect(savedRunsNote(activeId(store))).toBeUndefined();
    expect(runsInHand()).toHaveLength(1);
    store.close();
  });

  it('never keep the game from starting', async () => {
    const store = await open();
    leaveBehind(run(activeId(store)));
    const failing: GameStore = {
      ...store,
      persistent: true,
      getSnapshot: () => store.getSnapshot(),
      listProfiles: () => Promise.reject(new Error('the database went away')),
    };
    await expect(writeRunsLeftBehind(failing)).resolves.toBeUndefined();
    expect(runsInHand()).toHaveLength(1);
    store.close();
  });

  it('are dropped when the store refuses them for good, and do not hold up the next one', async () => {
    const store = await open();
    const damaged = run(activeId(store));
    leaveBehind({ ...damaged, delta: { ...damaged.delta, xp: -1 } });
    leaveBehind(run(activeId(store)));
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().wallet).toMatchObject({ xp: 20, coins: 10 });
    expect(vi.mocked(console.error).mock.calls[0]?.[1]).toBeInstanceOf(InvalidDeltaError);
    expect(runsInHand()).toEqual([]);
    store.close();
  });

  it('are left to the page that still plays them', async () => {
    const store = await open();
    vi.stubGlobal('navigator', {
      locks: {
        request: (_: string, options: { signal?: AbortSignal }) =>
          new Promise((_resolve, reject) =>
            options.signal?.addEventListener('abort', () => reject(new Error('gave up waiting'))),
          ),
      },
    });
    keepRunInHand(run(activeId(store)));
    await writeRunsLeftBehind(store);
    expect(store.getSnapshot().wallet).toMatchObject({ xp: 0, coins: 0 });
    expect(runsInHand()).toHaveLength(1);
    expect(console.error).not.toHaveBeenCalled();
    store.close();
  });
});

describe('what the child is told', () => {
  it('sums up the runs, once, and names only what was earned', async () => {
    const store = await open();
    leaveBehind(run(activeId(store)));
    leaveBehind(run(activeId(store), false, 'E'));
    await writeRunsLeftBehind(store);
    expect(savedRunsNote(activeId(store))).toBe(
      'Bài làm lần trước của bạn đã được lưu: +40 XP, +10 xu, +10 xu tiếng Anh.',
    );
    expect(savedRunsNote(activeId(store))).toBeUndefined();
    store.close();
  });

  it('names no reward when every answer was wrong', async () => {
    const store = await open();
    const session = run(activeId(store));
    leaveBehind({ ...session, delta: { ...session.delta, xp: 0, coins: 0 } });
    await writeRunsLeftBehind(store);
    expect(savedRunsNote(activeId(store))).toBe('Bài làm lần trước của bạn đã được lưu.');
    store.close();
  });

  it('is nothing for a child who left nothing behind', async () => {
    const store = await open();
    await writeRunsLeftBehind(store);
    expect(savedRunsNote(activeId(store))).toBeUndefined();
    store.close();
  });
});
