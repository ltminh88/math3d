import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import { openGameDb } from './idb-database';
import { MAX_REWARD_TIME, metaRewardLogKey, type RewardLogEntry } from './reward-log';
import { metaRewardWeekKey } from './save-schema';

let dbCounter = 0;
const MONDAY = 20787;
const T0 = Date.UTC(2026, 10, 30, 9);

async function seeded(eCoins: number, now: number) {
  const name = `reward-log-guard-${++dbCounter}`;
  const store = await openGameStore({ dbName: name, now: () => now });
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
  return { store, name, profileId };
}

async function rawMeta(name: string, key: string): Promise<unknown> {
  const db = await openGameDb({ name });
  const row = await db.get('meta', key);
  db.close();
  return row?.value;
}

describe('reward log cap and purchase guard', () => {
  it('advancing a legacy entry under a full log of newer used gifts keeps it, as given', async () => {
    const { store, name, profileId } = await seeded(0, T0);
    store.close();
    const full: RewardLogEntry[] = Array.from({ length: 52 }, (_, i) => ({
      entryId: `u-${i}`,
      rewardId: 'reward-gift-20k',
      at: T0 + (i + 1) * 1000,
      status: 'used',
      givenAt: T0 + (i + 1) * 1000,
      usedAt: T0 + (i + 1) * 1000,
    }));
    const db = await openGameDb({ name });
    await db.put('meta', { key: metaRewardLogKey(profileId), value: full });
    await db.put('meta', {
      key: metaRewardWeekKey(profileId),
      value: { week: MONDAY, rewardId: 'reward-mario-1h', at: T0 },
    });
    db.close();
    const reopened = await openGameStore({ dbName: name, now: () => T0 + 99_000 });
    expect(await reopened.advanceRewardEntry(`legacy-${MONDAY}`, 'pending')).toEqual({ ok: true });
    const stored = (await rawMeta(name, metaRewardLogKey(profileId))) as RewardLogEntry[];
    expect(stored).toHaveLength(52);
    expect(stored.find((e) => e.entryId === `legacy-${MONDAY}`)).toMatchObject({ status: 'given' });
    const shown = reopened.getSnapshot().rewardLog ?? [];
    expect(shown.filter((e) => e.entryId === `legacy-${MONDAY}`)).toEqual([
      expect.objectContaining({ status: 'given' }),
    ]);
    reopened.close();
  });

  it('a clock past 2100 stores the purchase at the latest valid time, and it survives a reload', async () => {
    const { store, name, profileId } = await seeded(5000, MAX_REWARD_TIME + 5000);
    expect(await store.purchaseReward('reward-gift-20k', 3000, MONDAY)).toEqual({ ok: true });
    expect(store.getSnapshot().rewardLog).toEqual([
      expect.objectContaining({ at: MAX_REWARD_TIME, status: 'pending' }),
    ]);
    expect(await rawMeta(name, metaRewardWeekKey(profileId))).toMatchObject({
      at: MAX_REWARD_TIME,
    });
    store.close();
    const reopened = await openGameStore({ dbName: name });
    expect(reopened.getSnapshot().rewardLog).toHaveLength(1);
    reopened.close();
  });

  it('a reward id outside the log grammar is refused before anything is written', async () => {
    const { store, name, profileId } = await seeded(5000, T0);
    await expect(store.purchaseReward('Bad Reward', 3000, MONDAY)).rejects.toThrow();
    expect(store.getSnapshot().wallet.eCoins).toBe(5000);
    expect(await rawMeta(name, metaRewardLogKey(profileId))).toBeUndefined();
    expect(await rawMeta(name, metaRewardWeekKey(profileId))).toBeUndefined();
    store.close();
  });
});
