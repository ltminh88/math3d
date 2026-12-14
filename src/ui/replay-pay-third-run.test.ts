// Same-day replay pay tiers: first run full, second half, third and later
// praise only (no coins), for stage, lesson and daily keys alike.
import { afterEach, describe, expect, it } from 'vitest';
import { dayNumber } from '../learning/daily-intervals';
import {
  DAILY_PLAY_KEY,
  lessonPlayKey,
  levelPlayKey,
  setRunReplayHalf,
} from '../learning/replay-pay';
import { questionReward } from '../learning/scoring';
import { createSessionRecorder } from '../learning/session-recorder';
import { openGameStore } from '../store/game-store';
import { createMemoryGameDb } from '../store/memory-database';
import { openReplayPayGate } from './replay-pay-gate';

const noon = (dayOffset: number) => new Date(2026, 11, 6 + dayOffset, 12).getTime();
const at = (ms: number) => () => ms;
const firstTry = {
  factKey: 'mul:2x3',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
} as const;

const openStore = () => openGameStore({ db: createMemoryGameDb() });
type Store = Awaited<ReturnType<typeof openStore>>;

afterEach(() => setRunReplayHalf(false));

/** One run of `key` answering once; returns the reward that answer paid. */
async function playOnce(
  store: Store,
  key: string,
  now: () => number,
  rewardPolicy?: 'half' | 'praise-only',
): Promise<{ xp: number; coins: number }> {
  const gate = openReplayPayGate(store, key, now);
  const reward = questionReward({ ...firstTry, rewardPolicy });
  await gate.played();
  gate.end();
  return reward;
}

/** Opens a run and leaves before any answer. */
function leaveUnanswered(store: Store, key: string, now: () => number): void {
  openReplayPayGate(store, key, now).end();
}

describe('third same-day run pays no coins', () => {
  it.each([
    ['stage', levelPlayKey('field', 1)],
    ['lesson', lessonPlayKey(4)],
    ['daily', DAILY_PLAY_KEY],
  ])('%s key: runs 1/2/3/4 pay full, half, none, none; XP unchanged', async (_label, key) => {
    const store = await openStore();
    expect(await playOnce(store, key, at(noon(0)))).toEqual({ xp: 10, coins: 5 });
    expect(await playOnce(store, key, at(noon(0)))).toEqual({ xp: 10, coins: 2 });
    expect(await playOnce(store, key, at(noon(0)))).toEqual({ xp: 10, coins: 0 });
    expect(await playOnce(store, key, at(noon(0)))).toEqual({ xp: 10, coins: 0 });
    store.close();
  });

  it('the next local day pays full again after a no-coins day', async () => {
    const store = await openStore();
    const key = levelPlayKey('island', 2);
    await playOnce(store, key, at(noon(0)));
    await playOnce(store, key, at(noon(0)));
    expect((await playOnce(store, key, at(noon(0)))).coins).toBe(0);
    expect(await playOnce(store, key, at(noon(1)))).toEqual({ xp: 10, coins: 5 });
    expect(await playOnce(store, key, at(noon(1)))).toEqual({ xp: 10, coins: 2 });
    store.close();
  });

  it('leaving before the first answer does not advance the tier', async () => {
    const store = await openStore();
    const key = lessonPlayKey(2);
    await playOnce(store, key, at(noon(0)));
    leaveUnanswered(store, key, at(noon(0)));
    expect((await playOnce(store, key, at(noon(0)))).coins).toBe(2);
    leaveUnanswered(store, key, at(noon(0)));
    expect((await playOnce(store, key, at(noon(0)))).coins).toBe(0);
    store.close();
  });

  it('one recorded play in an old save counts as one play, not two', async () => {
    const store = await openStore();
    const key = levelPlayKey('look-wb', 3);
    // The old record shape {day, keys} with the key present once.
    const day = dayNumber(noon(0));
    await store.markPlayedToday(key, day);
    expect((await playOnce(store, key, at(noon(0)))).coins).toBe(2);
    expect((await playOnce(store, key, at(noon(0)))).coins).toBe(0);
    store.close();
  });

  it('the tiers are per child', async () => {
    const store = await openStore();
    const key = levelPlayKey('field', 1);
    await playOnce(store, key, at(noon(0)));
    await playOnce(store, key, at(noon(0)));
    expect((await playOnce(store, key, at(noon(0)))).coins).toBe(0);
    const other = (await store.listProfiles()).find((p) => p.id !== store.getSnapshot().profile.id);
    if (!other) throw new Error('expected a second profile');
    await store.switchProfile(other.id);
    expect(await playOnce(store, key, at(noon(0)))).toEqual({ xp: 10, coins: 5 });
    store.close();
  });

  it("the grade-3 'half' policy halves again on run 2 and pays nothing on run 3", async () => {
    const store = await openStore();
    const key = levelPlayKey('forest', 1);
    expect(await playOnce(store, key, at(noon(0)), 'half')).toEqual({ xp: 5, coins: 2 });
    expect(await playOnce(store, key, at(noon(0)), 'half')).toEqual({ xp: 5, coins: 1 });
    expect(await playOnce(store, key, at(noon(0)), 'half')).toEqual({ xp: 5, coins: 0 });
    store.close();
  });

  it("the 'praise-only' policy pays nothing on every run", async () => {
    const store = await openStore();
    const key = DAILY_PLAY_KEY;
    expect(await playOnce(store, key, at(noon(0)), 'praise-only')).toEqual({ xp: 0, coins: 0 });
    expect(await playOnce(store, key, at(noon(0)), 'praise-only')).toEqual({ xp: 0, coins: 0 });
    expect(await playOnce(store, key, at(noon(0)), 'praise-only')).toEqual({ xp: 0, coins: 0 });
    store.close();
  });

  it('the recorder stores zero coins in both wallets on a third run, XP unchanged', async () => {
    const store = await openStore();
    const key = levelPlayKey('island', 1);
    await playOnce(store, key, at(noon(0)));
    await playOnce(store, key, at(noon(0)));
    const gate = openReplayPayGate(store, key, at(noon(0)));
    const recorder = createSessionRecorder({
      profileId: 'p1',
      levelId: 'island',
      sessionNo: 3,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => 'b3',
    });
    recorder.recordQuestion({ ...firstTry, factKey: 'sk:en-word-1', coinKind: 'E' });
    recorder.recordQuestion({ ...firstTry, factKey: 'mul:2x4' });
    await gate.played();
    gate.end();
    const { delta } = recorder.finish();
    expect(delta.eCoins ?? 0).toBe(0);
    expect(delta.coins).toBe(0);
    expect(delta.xp).toBe(20);
    store.close();
  });
});

describe('no-coins run surfaces', () => {
  it('the daily finish screen shows the no-coins note and no zero-coin line', async () => {
    const { finishScreenHtml } = await import('./daily-finish-screen');
    const { trp } = await import('./replay-pay-strings');
    const html = finishScreenHtml(undefined, 0, 0, false, 3, 5, 'none');
    expect(html).toContain(trp('noCoinsNote'));
    expect(html).not.toContain('+0');
    const half = finishScreenHtml(undefined, 4, 0, false, 3, 5, 'half');
    expect(half).toContain(trp('note'));
    expect(half).toContain('+4');
  });

  it('the item note prefers the no-coins line over the already-counted line', async () => {
    const { runItemNote } = await import('./practice-run-types');
    const { trp } = await import('./replay-pay-strings');
    const { td } = await import('./daily-practice-strings');
    expect(runItemNote({ startNote: trp('noCoinsStart'), alreadyCounted: true })).toBe(
      trp('noCoinsStart'),
    );
    expect(runItemNote({ startNote: null, alreadyCounted: true })).toBe(td('alreadyDone'));
    expect(runItemNote({ startNote: null, alreadyCounted: false })).toBeNull();
  });
});
