import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import type { GameStore } from './game-store-api';
import { openGameDb } from './idb-database';
import { decodeSaveCode, encodeSaveCodeCurrent, importOfDecodedSaveCode } from './save-code-codec';
import { metaRewardWeekKey } from './save-schema';

let dbCounter = 0;
const MONDAY = 20787;
const T0 = Date.UTC(2026, 10, 30, 9);
const audio = { sound: true, music: false };

async function openStore(now = T0): Promise<{ store: GameStore; name: string }> {
  const name = `reward-log-owner-${++dbCounter}`;
  return { store: await openGameStore({ dbName: name, now: () => now }), name };
}
async function giveE(store: GameStore, eCoins: number): Promise<void> {
  await store.commitSession({
    batchId: `seed-${++dbCounter}`,
    profileId: store.getSnapshot().profile.id,
    clientTs: 1,
    v: 1,
    facts: {},
    levels: {},
    xp: 0,
    coins: 0,
    eCoins,
  });
}
const exported = (store: GameStore) => {
  const decoded = decodeSaveCode(encodeSaveCodeCurrent(store.getSnapshot(), audio));
  if (!('owner' in decoded)) throw new Error('owner missing');
  return { records: importOfDecodedSaveCode(decoded, T0).records, owner: decoded.owner.learner };
};

describe('reward log on import: legacy gift and code owner', () => {
  it('a code from a child with only an old-style pending gift shows it pending on a fresh device', async () => {
    const a = await openStore();
    const pid = a.store.getSnapshot().profile.id;
    a.store.close();
    const db = await openGameDb({ name: a.name });
    await db.put('meta', {
      key: metaRewardWeekKey(pid),
      value: { week: MONDAY, rewardId: 'reward-mario-1h', at: T0 },
    });
    db.close();
    const source = await openGameStore({ dbName: a.name });
    const { records, owner } = exported(source);
    source.close();

    const fresh = await openStore();
    await fresh.store.replaceProgress(records, { codeOwner: owner });
    expect(fresh.store.getSnapshot().rewardLog).toEqual([
      { entryId: `legacy-${MONDAY}`, rewardId: 'reward-mario-1h', at: T0, status: 'pending' },
    ]);
    // Re-importing on the source device (week detail still there) does not duplicate it.
    const back = await openGameStore({ dbName: a.name });
    await back.replaceProgress(records, { codeOwner: owner });
    expect(back.getSnapshot().rewardLog?.map((e) => e.entryId)).toEqual([`legacy-${MONDAY}`]);
    fresh.store.close();
    back.close();
  });

  it("the other child's code into a slot takes only that code's log (Q25)", async () => {
    const { store } = await openStore();
    const [minh, linh] = (await store.listProfiles()).map((p) => p.id) as [string, string];
    await store.switchProfile(linh);
    await giveE(store, 5000);
    await store.purchaseReward('reward-pokemon-coin', 4000, MONDAY);
    const linhCode = exported(store);
    expect(linhCode.owner).toBe('grade1');
    await store.switchProfile(minh);
    await giveE(store, 5000);
    await store.purchaseReward('reward-mario-1h', 3000, MONDAY);
    expect(await store.replaceProgress(linhCode.records, { codeOwner: 'grade1' })).toBe('replaced');
    expect(store.getSnapshot().profile.learner).toBe('grade3');
    expect(store.getSnapshot().rewardLog?.map((e) => e.rewardId)).toEqual(['reward-pokemon-coin']);
    store.close();
  });

  it("the same child's code still merges, never lowering a status", async () => {
    const { store } = await openStore();
    await giveE(store, 5000);
    await store.purchaseReward('reward-mario-1h', 3000, MONDAY);
    const own = exported(store);
    expect(own.owner).toBe('grade3');
    const id = store.getSnapshot().rewardLog?.[0]?.entryId as string;
    expect(await store.advanceRewardEntry(id, 'pending')).toEqual({ ok: true });
    await store.replaceProgress(own.records, { codeOwner: 'grade3' });
    expect(store.getSnapshot().rewardLog).toEqual([
      expect.objectContaining({ entryId: id, status: 'given' }),
    ]);
    await store.replaceProgress(own.records);
    expect(store.getSnapshot().rewardLog).toEqual([
      expect.objectContaining({ entryId: id, status: 'given' }),
    ]);
    store.close();
  });
});
