import { afterEach, describe, expect, it } from 'vitest';
import {
  DAILY_PLAY_KEY,
  lessonPlayKey,
  levelPlayKey,
  runReplayHalf,
  setRunReplayHalf,
} from '../learning/replay-pay';
import { questionReward } from '../learning/scoring';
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

afterEach(() => setRunReplayHalf(false));

/** One run of `key`: opens the gate, answers `answers` questions, ends; returns the coins paid. */
async function playRun(
  store: Awaited<ReturnType<typeof openStore>>,
  key: string,
  now: () => number,
  answers = 1,
): Promise<number> {
  const gate = openReplayPayGate(store, key, now);
  let coins = 0;
  for (let i = 0; i < answers; i++) {
    coins += questionReward(firstTry).coins;
    await gate.played();
  }
  gate.end();
  return coins;
}

describe('replay half pay per run', () => {
  it('the first run of a stage pays full, a second run that day pays half', async () => {
    const store = await openStore();
    const key = levelPlayKey('field', 1);
    expect(await playRun(store, key, at(noon(0)), 2)).toBe(10);
    expect(await playRun(store, key, at(noon(0)), 2)).toBe(4);
    expect(await playRun(store, key, at(noon(0) + 3_600_000), 1)).toBe(2);
    store.close();
  });

  it('a different stage, level or book pays full the same day', async () => {
    const store = await openStore();
    await playRun(store, levelPlayKey('field', 1), at(noon(0)));
    expect(await playRun(store, levelPlayKey('field', 2), at(noon(0)))).toBe(5);
    expect(await playRun(store, levelPlayKey('island', 1), at(noon(0)))).toBe(5);
    expect(await playRun(store, levelPlayKey('look', 1), at(noon(0)))).toBe(5);
    store.close();
  });

  it('the next local day pays full again', async () => {
    const store = await openStore();
    const key = levelPlayKey('look-wb', 3);
    await playRun(store, key, at(noon(0)));
    expect(await playRun(store, key, at(noon(1)))).toBe(5);
    expect(await playRun(store, key, at(noon(1)))).toBe(2);
    store.close();
  });

  it('leaving before the first answer does not count as a play', async () => {
    const store = await openStore();
    const key = levelPlayKey('field', 1);
    await playRun(store, key, at(noon(0)), 0);
    expect(await playRun(store, key, at(noon(0)))).toBe(5);
    store.close();
  });

  it('lessons count per lesson', async () => {
    const store = await openStore();
    await playRun(store, lessonPlayKey(4), at(noon(0)));
    expect(await playRun(store, lessonPlayKey(4), at(noon(0)))).toBe(2);
    expect(await playRun(store, lessonPlayKey(5), at(noon(0)))).toBe(5);
    store.close();
  });

  it('a second daily set the same day pays half, the next day full', async () => {
    const store = await openStore();
    await playRun(store, DAILY_PLAY_KEY, at(noon(0)));
    expect(await playRun(store, DAILY_PLAY_KEY, at(noon(0)))).toBe(2);
    expect(await playRun(store, DAILY_PLAY_KEY, at(noon(1)))).toBe(5);
    store.close();
  });

  it('the gate reports half pay and ending the run restores full pay', async () => {
    const store = await openStore();
    const key = lessonPlayKey(1);
    const first = openReplayPayGate(store, key, at(noon(0)));
    expect(first.half).toBe(false);
    await first.played();
    first.end();
    const replay = openReplayPayGate(store, key, at(noon(0)));
    expect(replay.half).toBe(true);
    expect(runReplayHalf()).toBe(true);
    replay.end();
    expect(runReplayHalf()).toBe(false);
    expect(questionReward(firstTry).coins).toBe(5);
    store.close();
  });

  it('the played set is per child', async () => {
    const store = await openStore();
    const key = levelPlayKey('field', 1);
    await playRun(store, key, at(noon(0)));
    const other = (await store.listProfiles()).find((p) => p.id !== store.getSnapshot().profile.id);
    if (!other) throw new Error('expected a second profile');
    await store.switchProfile(other.id);
    expect(await playRun(store, key, at(noon(0)))).toBe(5);
    store.close();
  });
});
