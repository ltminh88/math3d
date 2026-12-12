import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SessionDelta } from '../learning/learning-types';
import { openGameDb } from './idb-database';
import {
  ALL_STORES,
  applyDelta,
  readSessionCount,
  sanitizeDaily,
  sanitizeGameMeta,
} from './progress-repository';
import { metaSessionCountKey } from './save-schema';

// The store's public paths check a balance before they spend, so nothing reaches these last
// guards in normal play. They are what stands between a bad caller or a damaged row and a
// negative wallet or a negative counter on disk, so they get tests of their own.

const PROFILE = 'p1';
let dbCounter = 0;
const openDb = () => openGameDb({ name: `negative-guards-${++dbCounter}` });

const delta = (over: Partial<SessionDelta>): SessionDelta => ({
  batchId: 'b1',
  profileId: PROFILE,
  clientTs: 1000,
  v: 1,
  facts: {},
  levels: {},
  xp: 0,
  coins: 0,
  ...over,
});

type Db = Awaited<ReturnType<typeof openDb>>;

async function apply(db: Db, over: Partial<SessionDelta>): Promise<void> {
  const tx = db.transaction(ALL_STORES, 'readwrite');
  try {
    await applyDelta(tx, delta(over), { now: 5000, sessionNo: 1 });
    await tx.done;
  } catch (error) {
    tx.abort();
    await tx.done.catch(() => undefined);
    throw error;
  }
}

describe('the wallet never goes below zero', () => {
  it('refuses to spend more coins than the wallet holds, and keeps the wallet', async () => {
    const db = await openDb();
    await db.put('wallet', { profileId: PROFILE, coins: 5, eCoins: 0, xp: 0 });
    await expect(apply(db, { coins: -6 })).rejects.toThrow('Wallet cannot go negative');
    expect((await db.get('wallet', PROFILE))?.coins).toBe(5);
    db.close();
  });

  it('lets the last coin be spent', async () => {
    const db = await openDb();
    await db.put('wallet', { profileId: PROFILE, coins: 5, eCoins: 0, xp: 0 });
    await apply(db, { coins: -5 });
    expect((await db.get('wallet', PROFILE))?.coins).toBe(0);
    db.close();
  });

  it('refuses to spend more English coins than the wallet holds, and keeps the wallet', async () => {
    const db = await openDb();
    await db.put('wallet', { profileId: PROFILE, coins: 9, eCoins: 3, xp: 0 });
    await expect(apply(db, { eCoins: -4 })).rejects.toThrow('Wallet cannot go negative');
    expect(await db.get('wallet', PROFILE)).toMatchObject({ coins: 9, eCoins: 3 });
    db.close();
  });

  it('lets the last English coin be spent', async () => {
    const db = await openDb();
    await db.put('wallet', { profileId: PROFILE, coins: 9, eCoins: 3, xp: 0 });
    await apply(db, { eCoins: -3 });
    expect((await db.get('wallet', PROFILE))?.eCoins).toBe(0);
    db.close();
  });

  it('a profile with no wallet row yet cannot spend', async () => {
    const db = await openDb();
    await expect(apply(db, { coins: -1 })).rejects.toThrow('Wallet cannot go negative');
    await expect(apply(db, { eCoins: -1 })).rejects.toThrow('Wallet cannot go negative');
    expect(await db.get('wallet', PROFILE)).toBeUndefined();
    db.close();
  });
});

describe('damaged saved values are not trusted', () => {
  it('a negative table or combo falls back to the value of an empty save', () => {
    const empty = sanitizeGameMeta({});
    expect(sanitizeGameMeta({ table: -3, combo: -1, started: true })).toEqual({
      ...empty,
      started: true,
    });
    expect(empty.table).toBeGreaterThanOrEqual(0);
    expect(empty.combo).toBeGreaterThanOrEqual(0);
  });

  it('a negative daily day reads as no day', () => {
    expect(sanitizeDaily({ lastDailyDay: -5, dailyStreak: 3 })).toEqual({
      lastDailyDay: 0,
      dailyStreak: 3,
    });
  });

  it('a negative daily streak reads as no streak', () => {
    expect(sanitizeDaily({ lastDailyDay: 20_000, dailyStreak: -2 })).toEqual({
      lastDailyDay: 20_000,
      dailyStreak: 0,
    });
    expect(sanitizeDaily({ lastDailyDay: -1, dailyStreak: -1 })).toBeUndefined();
  });

  it('a session count that is not a number reads as zero', async () => {
    const db = await openDb();
    const read = async (): Promise<number> => {
      const tx = db.transaction(ALL_STORES, 'readwrite');
      const count = await readSessionCount(tx, PROFILE);
      await tx.done;
      return count;
    };
    expect(await read()).toBe(0);
    await db.put('meta', { key: metaSessionCountKey(PROFILE), value: '7' });
    expect(await read()).toBe(0);
    await db.put('meta', { key: metaSessionCountKey(PROFILE), value: 7 });
    expect(await read()).toBe(7);
    db.close();
  });
});
