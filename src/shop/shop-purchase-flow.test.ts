import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from '../store/game-store';
import type { GameStore } from '../store/game-store-api';
import {
  decodeSaveCode,
  encodeSaveCodeV7,
  importOfDecodedSaveCode,
} from '../store/save-code-codec';
import { COSMETIC_CATALOG, type CosmeticItem } from './cosmetic-catalog';
import { realRewardById } from './real-rewards';
import { weekStartDayNumber } from './reward-week';
import {
  buyCosmetic,
  buyRealReward,
  equipCosmetic,
  equippedOf,
  itemState,
  missingCoins,
  rewardWeekState,
  unequipItem,
} from './shop-purchase-flow';

let dbCounter = 0;

async function storeWithCoins(coins: number): Promise<GameStore> {
  const store = await openGameStore({ dbName: `shop-flow-${++dbCounter}` });
  const profileId = store.getSnapshot().profile.id;
  await store.commitSession({
    batchId: `seed-${dbCounter}`,
    profileId,
    clientTs: 1,
    v: 1,
    facts: {},
    levels: {},
    xp: 0,
    coins,
  });
  return store;
}

const item = (id: string): CosmeticItem => {
  const found = COSMETIC_CATALOG.find((c) => c.id === id);
  if (!found) throw new Error(id);
  return found;
};
const scarf = item('vlm-red-scarf');
const cape = item('vlm-starry-cape');

describe('shop purchase flow', () => {
  it('refuses an item the wallet cannot pay for, without touching the store', async () => {
    const store = await storeWithCoins(scarf.price - 5);
    const before = store.getSnapshot();
    expect(itemState(scarf, before)).toBe('too-expensive');
    expect(missingCoins(scarf, before)).toBe(5);
    expect(await buyCosmetic(store, scarf)).toEqual({
      ok: false,
      reason: 'insufficient-coins',
      missing: 5,
    });
    expect(store.getSnapshot()).toBe(before);
    store.close();
  });

  it('buys once: coins debited, item owned, a second buy is refused', async () => {
    const store = await storeWithCoins(100);
    expect(itemState(scarf, store.getSnapshot())).toBe('affordable');
    expect(await buyCosmetic(store, scarf)).toEqual({ ok: true });
    const after = store.getSnapshot();
    expect(after.wallet.coins).toBe(100 - scarf.price);
    expect(after.ownedCosmetics).toEqual([scarf.id]);
    expect(itemState(scarf, after)).toBe('owned');
    expect(await buyCosmetic(store, scarf)).toEqual({ ok: false, reason: 'already-owned' });
    expect(store.getSnapshot().wallet.coins).toBe(100 - scarf.price);
    store.close();
  });

  it('equips only owned items, several spots at once, and unequips one at a time', async () => {
    const store = await storeWithCoins(200);
    expect(await equipCosmetic(store, scarf)).toEqual({ ok: false, reason: 'not-owned' });
    expect(equippedOf(store.getSnapshot())).toEqual({ vlm: {}, avatar: {}, decor: [] });

    await buyCosmetic(store, scarf);
    await buyCosmetic(store, cape);
    expect(await equipCosmetic(store, scarf)).toEqual({ ok: true });
    expect(itemState(scarf, store.getSnapshot())).toBe('equipped');
    await equipCosmetic(store, cape);
    expect(equippedOf(store.getSnapshot()).vlm).toEqual({
      neck: 'vlm-red-scarf',
      back: 'vlm-starry-cape',
    });
    expect(itemState(scarf, store.getSnapshot())).toBe('equipped');
    expect(equippedOf(store.getSnapshot()).avatar).toEqual({});

    await unequipItem(store, cape);
    expect(store.getSnapshot().profile.settings.equipped.vlm).toEqual({
      neck: 'vlm-red-scarf',
    });
    expect(equippedOf(store.getSnapshot()).vlm).toEqual({ neck: 'vlm-red-scarf' });
    expect(itemState(cape, store.getSnapshot())).toBe('owned');
    store.close();
  });

  it('ignores an equipped id that is not owned, unknown, or in the wrong slot', async () => {
    const store = await storeWithCoins(0);
    await store.setEquipped({
      vlm: { neck: scarf.id }, // not owned
      avatar: { head: 'retired-item' }, // unknown
      decor: ['vlm-red-scarf'], // a VLM item placed as decor
    });
    expect(equippedOf(store.getSnapshot())).toEqual({ vlm: {}, avatar: {}, decor: [] });
    store.close();
  });
});

describe('real reward purchase (S2/S3)', () => {
  const reward = realRewardById('reward-gift-20k');
  if (!reward) throw new Error('reward-gift-20k missing');
  const monday = new Date(2026, 10, 30, 12).getTime();
  const tuesday = new Date(2026, 11, 1, 12).getTime();
  const nextMonday = new Date(2026, 11, 7, 12).getTime();
  const sundayBefore = new Date(2026, 10, 29, 12).getTime();
  const AT = Date.UTC(2026, 9, 31, 8, 30, 15);
  const audio = { sound: true, music: false };

  async function storeWithE(eCoins: number): Promise<GameStore> {
    const store = await openGameStore({ dbName: `shop-reward-${++dbCounter}` });
    const profileId = store.getSnapshot().profile.id;
    await store.commitSession({
      batchId: `seed-e-${dbCounter}`,
      profileId,
      clientTs: 1,
      v: 1,
      facts: {},
      levels: {},
      xp: 0,
      coins: 0,
      eCoins,
    });
    return store;
  }

  it('refuses when the E balance is short, without touching the store', async () => {
    const store = await storeWithE(2999);
    const before = store.getSnapshot();
    expect(await buyRealReward(store, reward, monday)).toEqual({
      ok: false,
      reason: 'insufficient-ecoins',
      missing: 1,
    });
    expect(store.getSnapshot()).toBe(before);
    store.close();
  });

  it('buys once: E debited, week recorded; a second buy the same week is refused', async () => {
    const store = await storeWithE(5000);
    expect(rewardWeekState(store.getSnapshot(), monday)).toEqual({ status: 'available' });
    expect(await buyRealReward(store, reward, monday)).toEqual({ ok: true });
    const after = store.getSnapshot();
    expect(after.wallet.eCoins).toBe(2000);
    expect(after.rewardWeekStart).toBe(weekStartDayNumber(monday));
    // R221.3: the record keeps which reward was bought and when.
    expect(after.lastRewardPurchase?.rewardId).toBe('reward-gift-20k');
    expect(typeof after.lastRewardPurchase?.at).toBe('number');
    expect(rewardWeekState(after, tuesday)).toEqual({
      status: 'bought-this-week',
      daysLeft: 6,
    });
    expect(await buyRealReward(store, reward, tuesday)).toEqual({
      ok: false,
      reason: 'already-this-week',
    });
    expect(store.getSnapshot().wallet.eCoins).toBe(2000);
    store.close();
  });

  it('turning the clock back does not reopen the week (R221.2)', async () => {
    const store = await storeWithE(7000);
    expect(await buyRealReward(store, reward, monday)).toEqual({ ok: true });
    // Sunday before the purchase week: the stored Monday is at/after this week's Monday.
    expect(rewardWeekState(store.getSnapshot(), sundayBefore)).toEqual({
      status: 'bought-this-week',
      daysLeft: 1,
    });
    expect(await buyRealReward(store, reward, sundayBefore)).toEqual({
      ok: false,
      reason: 'already-this-week',
    });
    expect(store.getSnapshot().wallet.eCoins).toBe(4000);
    store.close();
  });

  it('an import without rw keeps the weekly limit (R221.1)', async () => {
    const store = await storeWithE(6000);
    // Code A exported on Sunday, before any purchase: it carries E but no rw.
    const codeA = encodeSaveCodeV7(store.getSnapshot(), audio);
    expect(await buyRealReward(store, reward, monday)).toEqual({ ok: true });
    expect(store.getSnapshot().wallet.eCoins).toBe(3000);
    // Re-import code A: E returns to 6000, but the week record must survive.
    const { records } = importOfDecodedSaveCode(decodeSaveCode(codeA), AT);
    expect(records.rewardWeekStart).toBeUndefined();
    expect(await store.replaceProgress(records)).toBe('replaced');
    const after = store.getSnapshot();
    expect(after.wallet.eCoins).toBe(6000);
    expect(after.rewardWeekStart).toBe(weekStartDayNumber(monday));
    expect(after.lastRewardPurchase?.rewardId).toBe('reward-gift-20k');
    expect(await buyRealReward(store, reward, tuesday)).toEqual({
      ok: false,
      reason: 'already-this-week',
    });
    expect(store.getSnapshot().wallet.eCoins).toBe(6000);
    store.close();
  });

  it('an import with a newer rw takes the newer week (R221.1)', async () => {
    const store = await storeWithE(7000);
    expect(await buyRealReward(store, reward, monday)).toEqual({ ok: true });
    const { records } = importOfDecodedSaveCode(
      decodeSaveCode(encodeSaveCodeV7(store.getSnapshot(), audio)),
      AT,
    );
    // A code whose week is newer than the stored one (detail unknown to this device).
    records.rewardWeekStart = weekStartDayNumber(nextMonday);
    await store.replaceProgress(records);
    const after = store.getSnapshot();
    expect(after.rewardWeekStart).toBe(weekStartDayNumber(nextMonday));
    expect(after.lastRewardPurchase).toBeUndefined();
    store.close();
  });

  it('the next week opens again', async () => {
    const store = await storeWithE(7000);
    expect(await buyRealReward(store, reward, monday)).toEqual({ ok: true });
    expect(rewardWeekState(store.getSnapshot(), nextMonday)).toEqual({ status: 'available' });
    expect(await buyRealReward(store, reward, nextMonday)).toEqual({ ok: true });
    expect(store.getSnapshot().wallet.eCoins).toBe(1000);
    store.close();
  });
});
