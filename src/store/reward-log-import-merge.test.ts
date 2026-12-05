import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import type { GameStore } from './game-store-api';
import { openGameDb } from './idb-database';
import { emptyProgressRecords } from './profile-replacement';
import type { RewardLogEntry } from './reward-log';
import { decodeSaveCode, encodeSaveCodeCurrent, importOfDecodedSaveCode } from './save-code-codec';
import { metaRewardWeekKey } from './save-schema';

let dbCounter = 0;
const MONDAY = 20787;
const T0 = Date.UTC(2026, 10, 30, 9);
const audio = { sound: true, music: false };

async function storeWithE(eCoins: number): Promise<{ store: GameStore; name: string }> {
  const name = `reward-log-merge-${++dbCounter}`;
  const store = await openGameStore({ dbName: name, now: () => T0 });
  await store.commitSession({
    batchId: `seed-${name}`,
    profileId: store.getSnapshot().profile.id,
    clientTs: 1,
    v: 1,
    facts: {},
    levels: {},
    xp: 0,
    coins: 0,
    eCoins,
  });
  return { store, name };
}
const recordsOf = (code: string) => importOfDecodedSaveCode(decodeSaveCode(code), T0).records;

describe('reward log on import and reset', () => {
  it('importing an old code without a log keeps the device log under the new profile id', async () => {
    const { store } = await storeWithE(5000);
    const before = encodeSaveCodeCurrent(store.getSnapshot(), audio);
    expect(before.startsWith('M3D8-')).toBe(true);
    await store.purchaseReward('reward-gift-20k', 3000, MONDAY);
    const log = store.getSnapshot().rewardLog;
    const oldId = store.getSnapshot().profile.id;
    expect(await store.replaceProgress(recordsOf(before))).toBe('replaced');
    expect(store.getSnapshot().profile.id).not.toBe(oldId);
    expect(store.getSnapshot().rewardLog).toEqual(log);
    expect(store.getSnapshot().wallet.eCoins).toBe(5000);
    store.close();
  });

  it('importing a code with a log merges it; the higher status wins', async () => {
    const { store } = await storeWithE(5000);
    await store.purchaseReward('reward-gift-20k', 3000, MONDAY);
    const mine = store.getSnapshot().rewardLog?.[0] as RewardLogEntry;
    const records = recordsOf(encodeSaveCodeCurrent(store.getSnapshot(), audio));
    const other: RewardLogEntry = {
      entryId: 'from-other-device',
      rewardId: 'reward-mario-1h',
      at: T0 - 1000,
      status: 'pending',
    };
    records.rewardLog = [{ ...mine, status: 'given', givenAt: T0 + 50 }, other];
    await store.replaceProgress(records);
    expect(store.getSnapshot().rewardLog).toEqual([
      { ...mine, status: 'given', givenAt: T0 + 50 },
      other,
    ]);
    store.close();
  });

  it('a profile reset keeps the reward log, like the week limit', async () => {
    const { store } = await storeWithE(5000);
    await store.purchaseReward('reward-gift-20k', 3000, MONDAY);
    const log = store.getSnapshot().rewardLog;
    await store.replaceProgress(emptyProgressRecords());
    expect(store.getSnapshot().rewardLog).toEqual(log);
    expect(store.getSnapshot().storedRewardLog).toEqual(log);
    store.close();
  });

  it('an old-style pending purchase survives an import whose week is newer', async () => {
    const { store, name } = await storeWithE(0);
    const pid = store.getSnapshot().profile.id;
    const records = recordsOf(encodeSaveCodeCurrent(store.getSnapshot(), audio));
    store.close();
    const db = await openGameDb({ name });
    await db.put('meta', {
      key: metaRewardWeekKey(pid),
      value: { week: MONDAY, rewardId: 'reward-mario-1h', at: T0 },
    });
    db.close();
    const reopened = await openGameStore({ dbName: name, now: () => T0 });
    const legacy = reopened.getSnapshot().rewardLog;
    expect(legacy?.map((e) => e.entryId)).toEqual([`legacy-${MONDAY}`]);
    records.rewardWeekStart = MONDAY + 7;
    await reopened.replaceProgress(records);
    expect(reopened.getSnapshot().rewardWeekStart).toBe(MONDAY + 7);
    expect(reopened.getSnapshot().rewardLog).toEqual(legacy);
    reopened.close();
  });
});
