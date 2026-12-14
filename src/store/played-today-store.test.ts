import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DAILY_PLAY_KEY, lessonPlayKey, levelPlayKey } from '../learning/replay-pay';
import { openGameStore } from './game-store';
import type { GameStore } from './game-store-api';
import { openGameDb } from './idb-database';
import { createMemoryGameDb } from './memory-database';
import { encodeSaveCodeCurrent } from './save-code-codec';
import { metaPlayedTodayKey } from './save-schema';

const DAY = 20793;
const audio = { sound: true, music: false };
let dbCounter = 0;
const freshName = () => `played-today-${++dbCounter}`;

const backends: Array<[string, () => Promise<GameStore>]> = [
  ['indexeddb', () => openGameStore({ dbName: freshName() })],
  ['memory', () => openGameStore({ db: createMemoryGameDb() })],
];

describe.each(backends)('played-today state on %s', (_label, open) => {
  it('a profile with nothing played has no playedToday field', async () => {
    const store = await open();
    expect('playedToday' in store.getSnapshot()).toBe(false);
    store.close();
  });

  it('marks keys per day and resets on a new day', async () => {
    const store = await open();
    await store.markPlayedToday(levelPlayKey('field', 1), DAY);
    await store.markPlayedToday(lessonPlayKey(2), DAY);
    await store.markPlayedToday(levelPlayKey('field', 1), DAY);
    expect(store.getSnapshot().playedToday).toEqual({
      day: DAY,
      keys: [levelPlayKey('field', 1), lessonPlayKey(2), levelPlayKey('field', 1)],
    });
    await store.markPlayedToday(DAILY_PLAY_KEY, DAY + 1);
    expect(store.getSnapshot().playedToday).toEqual({ day: DAY + 1, keys: [DAILY_PLAY_KEY] });
    store.close();
  });

  it('the save code is byte-for-byte the same with or without played state', async () => {
    const store = await open();
    const before = encodeSaveCodeCurrent(store.getSnapshot(), audio);
    await store.markPlayedToday(levelPlayKey('island', 3), DAY);
    expect(store.getSnapshot().playedToday).toBeDefined();
    expect(encodeSaveCodeCurrent(store.getSnapshot(), audio)).toBe(before);
    store.close();
  });
});

describe('played-today storage', () => {
  it('persists per profile across a reopen', async () => {
    const name = freshName();
    const store = await openGameStore({ dbName: name });
    await store.markPlayedToday(levelPlayKey('look', 4), DAY);
    store.close();
    const reopened = await openGameStore({ dbName: name });
    expect(reopened.getSnapshot().playedToday).toEqual({
      day: DAY,
      keys: [levelPlayKey('look', 4)],
    });
    reopened.close();
  });

  it('an old save with a malformed record loads as nothing played', async () => {
    const name = freshName();
    const store = await openGameStore({ dbName: name });
    const id = store.getSnapshot().profile.id;
    store.close();
    const db = await openGameDb({ name });
    await db.put('meta', { key: metaPlayedTodayKey(id), value: 'garbage' });
    db.close();
    const reopened = await openGameStore({ dbName: name });
    expect('playedToday' in reopened.getSnapshot()).toBe(false);
    await reopened.markPlayedToday(lessonPlayKey(1), DAY);
    expect(reopened.getSnapshot().playedToday).toEqual({ day: DAY, keys: [lessonPlayKey(1)] });
    reopened.close();
  });

  it('the other child keeps an empty set', async () => {
    const store = await openGameStore({ db: createMemoryGameDb() });
    await store.markPlayedToday(levelPlayKey('field', 1), DAY);
    const other = (await store.listProfiles()).find((p) => p.id !== store.getSnapshot().profile.id);
    if (!other) throw new Error('expected a second profile');
    await store.switchProfile(other.id);
    expect('playedToday' in store.getSnapshot()).toBe(false);
    store.close();
  });
});
