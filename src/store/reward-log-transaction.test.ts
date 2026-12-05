import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import type { GameStore } from './game-store-api';
import { openGameDb } from './idb-database';
import { metaRewardLogKey } from './reward-log';
import { metaRewardWeekKey } from './save-schema';

let dbCounter = 0;
const MONDAY = 20787;
const T0 = Date.UTC(2026, 10, 30, 9);
const DAY = 86400000;

interface Clocked {
  store: GameStore;
  name: string;
  setNow: (t: number) => void;
}

async function storeWithE(eCoins: number, name = `reward-log-${++dbCounter}`): Promise<Clocked> {
  let t = T0;
  const store = await openGameStore({ dbName: name, now: () => t });
  const profileId = store.getSnapshot().profile.id;
  await store.commitSession({
    batchId: `seed-${name}`,
    profileId,
    clientTs: 1,
    v: 1,
    facts: {},
    levels: {},
    xp: 0,
    coins: 0,
    eCoins,
  });
  return { store, name, setNow: (n) => (t = n) };
}

async function rawLog(name: string, profileId: string): Promise<unknown> {
  const db = await openGameDb({ name });
  const row = await db.get('meta', metaRewardLogKey(profileId));
  db.close();
  return row?.value;
}

describe('reward log in the store', () => {
  it('a purchase writes exactly one pending entry with the debit, and survives a reload', async () => {
    const { store, name } = await storeWithE(5000);
    expect(await store.purchaseReward('reward-gift-20k', 3000, MONDAY)).toEqual({ ok: true });
    const snap = store.getSnapshot();
    expect(snap.wallet.eCoins).toBe(2000);
    expect(snap.rewardLog).toEqual([
      { entryId: expect.any(String), rewardId: 'reward-gift-20k', at: T0, status: 'pending' },
    ]);
    expect(snap.storedRewardLog).toEqual(snap.rewardLog);
    store.close();
    const reopened = await openGameStore({ dbName: name });
    expect(reopened.getSnapshot().rewardLog).toEqual(snap.rewardLog);
    reopened.close();
  });

  it('a refused purchase adds no entry', async () => {
    const { store, name } = await storeWithE(4000);
    const pid = store.getSnapshot().profile.id;
    expect(await store.purchaseReward('reward-gift-20k', 5000, MONDAY)).toEqual({
      ok: false,
      reason: 'insufficient-ecoins',
    });
    expect(await rawLog(name, pid)).toBeUndefined();
    expect(await store.purchaseReward('reward-gift-20k', 3000, MONDAY)).toEqual({ ok: true });
    expect(await store.purchaseReward('reward-gift-20k', 100, MONDAY)).toEqual({
      ok: false,
      reason: 'already-this-week',
    });
    expect(store.getSnapshot().rewardLog).toHaveLength(1);
    store.close();
  });

  it('advances pending -> given -> used with stamps; the week limit ignores the status', async () => {
    const { store, setNow } = await storeWithE(9000);
    await store.purchaseReward('reward-gift-20k', 3000, MONDAY);
    const id = store.getSnapshot().rewardLog?.[0]?.entryId as string;
    setNow(T0 + 1000);
    expect(await store.advanceRewardEntry(id, 'pending')).toEqual({ ok: true });
    setNow(T0 + 2000);
    expect(await store.advanceRewardEntry(id, 'given')).toEqual({ ok: true });
    expect(store.getSnapshot().rewardLog?.[0]).toMatchObject({
      status: 'used',
      givenAt: T0 + 1000,
      usedAt: T0 + 2000,
    });
    expect(await store.advanceRewardEntry(id, 'used')).toEqual({ ok: false, reason: 'final' });
    expect(await store.advanceRewardEntry('nope', 'pending')).toEqual({
      ok: false,
      reason: 'not-found',
    });
    expect(await store.purchaseReward('reward-mario-1h', 3000, MONDAY)).toEqual({
      ok: false,
      reason: 'already-this-week',
    });
    store.close();
  });

  it('a stale step from a second tab is refused and writes nothing', async () => {
    const a = await storeWithE(5000);
    await a.store.purchaseReward('reward-gift-20k', 3000, MONDAY);
    const b = await openGameStore({ dbName: a.name, now: () => T0 + 5000 });
    const id = a.store.getSnapshot().rewardLog?.[0]?.entryId as string;
    expect(await a.store.advanceRewardEntry(id, 'pending')).toEqual({ ok: true });
    const before = await rawLog(a.name, a.store.getSnapshot().profile.id);
    expect(await b.advanceRewardEntry(id, 'pending')).toEqual({ ok: false, reason: 'stale' });
    expect(await rawLog(a.name, a.store.getSnapshot().profile.id)).toEqual(before);
    a.store.close();
    b.close();
  });

  it('a refused step reloads the snapshot so the panel shows what another tab stored', async () => {
    const a = await storeWithE(5000);
    await a.store.purchaseReward('reward-gift-20k', 3000, MONDAY);
    const b = await openGameStore({ dbName: a.name, now: () => T0 + 5000 });
    const id = a.store.getSnapshot().rewardLog?.[0]?.entryId as string;
    await a.store.advanceRewardEntry(id, 'pending');
    expect(b.getSnapshot().rewardLog?.[0]?.status).toBe('pending');
    expect(await b.advanceRewardEntry(id, 'pending')).toEqual({ ok: false, reason: 'stale' });
    expect(b.getSnapshot().rewardLog?.[0]?.status).toBe('given');
    a.store.close();
    b.close();
  });

  it('an old-style purchase shows as legacy, is kept when next week is bought, and advances for real', async () => {
    const { store, name } = await storeWithE(9000);
    const pid = store.getSnapshot().profile.id;
    store.close();
    const db = await openGameDb({ name });
    await db.put('meta', {
      key: metaRewardWeekKey(pid),
      value: { week: MONDAY, rewardId: 'reward-mario-1h', at: T0 },
    });
    db.close();
    let t = T0 + 7 * DAY;
    const reopened = await openGameStore({ dbName: name, now: () => t });
    const legacy = {
      entryId: `legacy-${MONDAY}`,
      rewardId: 'reward-mario-1h',
      at: T0,
      status: 'pending',
    };
    expect(reopened.getSnapshot().rewardLog).toEqual([legacy]);
    expect(reopened.getSnapshot().storedRewardLog).toBeUndefined();
    expect(await reopened.purchaseReward('reward-gift-20k', 3000, MONDAY + 7)).toEqual({
      ok: true,
    });
    const log = reopened.getSnapshot().rewardLog ?? [];
    expect(log.map((e) => e.entryId)).toEqual([expect.any(String), `legacy-${MONDAY}`]);
    expect(reopened.getSnapshot().storedRewardLog).toEqual(log);
    t += 1000;
    expect(await reopened.advanceRewardEntry(`legacy-${MONDAY}`, 'pending')).toEqual({ ok: true });
    expect(reopened.getSnapshot().rewardLog?.[1]).toMatchObject({ status: 'given' });
    reopened.close();
  });

  it('advancing a virtual legacy entry writes it into the log', async () => {
    const { store, name } = await storeWithE(0);
    const pid = store.getSnapshot().profile.id;
    store.close();
    const db = await openGameDb({ name });
    await db.put('meta', {
      key: metaRewardWeekKey(pid),
      value: { week: MONDAY, rewardId: 'reward-mario-1h', at: T0 },
    });
    db.close();
    const reopened = await openGameStore({ dbName: name, now: () => T0 + 500 });
    expect(await reopened.advanceRewardEntry(`legacy-${MONDAY}`, 'pending')).toEqual({ ok: true });
    expect(await rawLog(name, pid)).toEqual([
      {
        entryId: `legacy-${MONDAY}`,
        rewardId: 'reward-mario-1h',
        at: T0,
        status: 'given',
        givenAt: T0 + 500,
      },
    ]);
    expect(reopened.getSnapshot().rewardLog).toHaveLength(1);
    reopened.close();
  });
});
