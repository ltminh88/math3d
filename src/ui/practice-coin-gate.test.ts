import { describe, expect, it, vi } from 'vitest';
import { CORRECT_ANSWER_REWARD } from '../quiz/quiz-rewards';
import { openGameStore } from '../store/game-store';
import { createMemoryGameDb } from '../store/memory-database';
import { type PracticeCoinStore, practiceCoinReward } from './practice-coin-gate';

const noon = (dayOffset: number) => new Date(2026, 11, 6 + dayOffset, 12).getTime();
const at = (ms: number) => () => ms;
const openStore = () => openGameStore({ db: createMemoryGameDb() });
const firstTry = { ...CORRECT_ANSWER_REWARD };
const secondTry = { xp: 5, coins: 2 };
const noCoins = { xp: 0, coins: 0 };

/** Coins for four first-try correct answers in a row, one sitting. */
function fourAnswers(store: PracticeCoinStore, now: () => number): number[] {
  return [0, 1, 2, 3].map(() => practiceCoinReward(store, firstTry, now).coins);
}

describe('practice cell coins once a day', () => {
  it('the first correct answer pays coins, the rest that day pay praise and XP only', async () => {
    const store = await openStore();
    expect(fourAnswers(store, at(noon(0)))).toEqual([5, 0, 0, 0]);
    expect(practiceCoinReward(store, firstTry, at(noon(0)))).toEqual({ xp: 10, coins: 0 });
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('leaving and re-entering the same day does not pay again', async () => {
    const store = await openStore();
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(5);
    // The mark lands asynchronously; an immediate re-entry is still capped,
    // and so is one after the write has landed.
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(0);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(0);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('the next local day pays again', async () => {
    const store = await openStore();
    expect(fourAnswers(store, at(noon(0)))).toEqual([5, 0, 0, 0]);
    expect(fourAnswers(store, at(noon(1)))).toEqual([5, 0, 0, 0]);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('the two profiles are independent', async () => {
    const store = await openStore();
    expect(fourAnswers(store, at(noon(0)))).toEqual([5, 0, 0, 0]);
    const other = (await store.listProfiles()).find((p) => p.id !== store.getSnapshot().profile.id);
    if (!other) throw new Error('expected a second profile');
    await store.switchProfile(other.id);
    expect(fourAnswers(store, at(noon(0)))).toEqual([5, 0, 0, 0]);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('an old save with no played-today record pays the first answer and marks the day', async () => {
    const store = await openStore();
    expect('playedToday' in store.getSnapshot()).toBe(false);
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(5);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(0);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('a wrong pick then correct pays its smaller coins once', async () => {
    const store = await openStore();
    expect(practiceCoinReward(store, secondTry, at(noon(0)))).toEqual({ xp: 5, coins: 2 });
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(0);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('a correct answer that pays no coins does not use up the day', async () => {
    const store = await openStore();
    expect(practiceCoinReward(store, noCoins, at(noon(0)))).toEqual(noCoins);
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(5);
    expect(practiceCoinReward(store, firstTry, at(noon(0))).coins).toBe(0);
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());
    store.close();
  });

  it('a failed mark still caps the sitting and never throws', async () => {
    const failing: PracticeCoinStore = {
      getSnapshot: () => ({ profile: { id: 'p-fail' } }) as never,
      markPlayedToday: () => Promise.reject(new Error('disk full')),
    };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(practiceCoinReward(failing, firstTry, at(noon(0))).coins).toBe(5);
    expect(practiceCoinReward(failing, firstTry, at(noon(0))).coins).toBe(0);
    await vi.waitFor(() => expect(spy).toHaveBeenCalled());
    spy.mockRestore();
  });
});
