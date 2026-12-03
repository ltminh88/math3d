// Switching between the two child profiles: every store (wallet, facts, levels, stickers via
// fact boxes, purchases, daily) stays with its own child; a reset or a save-code import only
// touches the active child. Cross-tab rules: game-store-two-profiles-cross-tab.test.ts.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SessionDelta } from '../learning/learning-types';
import { type GameStore, openGameStore } from './game-store';
import { importLegacySave } from './legacy-save-import';
import { createMemoryGameDb } from './memory-database';
import { emptyProgressRecords } from './profile-replacement';
import { decodeSaveCode, importOfDecodedSaveCode } from './save-code-codec';
import { SHIPPED_M3D2_CODE } from './save-code-shipped-m3d2-fixture';
import { SHIPPED_M3D3_CODE } from './save-code-shipped-m3d3-fixture';
import { SHIPPED_M3D4_CODE } from './save-code-shipped-m3d4-fixture';
import { SHIPPED_M3D6_CODE } from './save-code-shipped-m3d6-fixture';
import { learnerOf } from './save-schema';

// Stand-in names: real names never appear in tests (the repository is public).
const NAMES = { grade3: 'Anh Thử', grade1: 'Em Thử' };
globalThis.__ROSTER_NICKNAMES__ = NAMES;

let dbCounter = 0;
const ids = () => {
  let n = 0;
  return () => `id-${++n}`;
};
const backends: Array<[string, () => () => Promise<GameStore>]> = [
  [
    'indexeddb',
    () => {
      const dbName = `two-profiles-db-${++dbCounter}`;
      return () => openGameStore({ dbName, newId: ids(), now: () => 50 });
    },
  ],
  [
    'memory',
    () => {
      const db = createMemoryGameDb();
      return () => openGameStore({ db, newId: ids(), now: () => 50 });
    },
  ],
];

const play = (profileId: string, batchId: string): SessionDelta => ({
  batchId,
  profileId,
  clientTs: 1,
  v: 1,
  facts: { 'mul:3x7': { a: 4, c: 4, ms: 8000, box: 4, seenAt: 40 } },
  levels: { field: { stars: 2, bestScore: 90 } },
  xp: 30,
  coins: 25,
});

/** Everything a child owns, as the snapshot shows it (profile identity excluded). */
const progressOf = (store: GameStore) => {
  const { profile: _p, ...rest } = store.getSnapshot();
  return rest;
};

async function profileIds(store: GameStore): Promise<[string, string]> {
  const [minh, linh] = await store.listProfiles();
  if (!minh || !linh) throw new Error('roster missing');
  return [minh.id, linh.id];
}

describe.each(backends)('two child profiles on %s', (_label, sharedDb) => {
  it('switching isolates wallet, facts, levels, purchases and daily both ways', async () => {
    const store = await sharedDb()();
    const [minh, linh] = await profileIds(store);
    await store.commitSession(play(minh, 'm1'));
    await store.commitDailyRun(100);
    expect((await store.purchaseCosmetic('vlm-star-band', 10)).ok).toBe(true);
    await store.updateGameMeta({ started: true, table: 7 });
    const minhProgress = progressOf(store);
    expect(minhProgress.wallet.coins).toBe(25);

    await store.switchProfile(linh);
    expect(store.getSnapshot().profile).toMatchObject({ id: linh, nickname: NAMES.grade1 });
    expect(progressOf(store)).toEqual({
      factStats: {},
      levelProgress: {},
      wallet: { coins: 0, eCoins: 0, xp: 0 },
      ownedCosmetics: [],
      sessionCount: 0,
      gameMeta: { table: 0, combo: 0, started: false },
      daily: undefined,
    });
    await store.commitSession(play(linh, 'l1'));
    await store.commitDailyRun(101);
    const linhProgress = progressOf(store);

    await store.switchProfile(minh);
    expect(progressOf(store)).toEqual(minhProgress);
    await store.switchProfile(linh);
    expect(progressOf(store)).toEqual(linhProgress);
    store.close();
  });

  it('the active child is remembered across reopen', async () => {
    const open = sharedDb();
    const store = await open();
    const [, linh] = await profileIds(store);
    await store.switchProfile(linh);
    const again = await open();
    expect(again.getSnapshot().profile.id).toBe(linh);
    store.close();
  });

  it('refuses to switch to a profile outside the roster', async () => {
    const store = await sharedDb()();
    const before = store.getSnapshot().profile.id;
    await expect(store.switchProfile('stranger')).rejects.toThrow();
    expect(store.getSnapshot().profile.id).toBe(before);
    store.close();
  });

  it('a reset wipes only the active child and keeps who the child is', async () => {
    const store = await sharedDb()();
    const [minh, linh] = await profileIds(store);
    await store.commitSession(play(minh, 'm1'));
    const minhProgress = progressOf(store);
    await store.switchProfile(linh);
    await store.commitSession(play(linh, 'l1'));

    await store.replaceProgress(emptyProgressRecords());
    const resetLinh = store.getSnapshot().profile;
    expect(resetLinh).toMatchObject({
      nickname: NAMES.grade1,
      learner: 'grade1',
      avatarId: 'girl',
    });
    expect(store.getSnapshot().wallet).toEqual({ coins: 0, eCoins: 0, xp: 0 });
    const [minhAfter, linhAfter] = await store.listProfiles();
    expect(minhAfter?.id).toBe(minh);
    expect(linhAfter?.id).toBe(resetLinh.id);
    // The replaced profile's rows are kept (nothing deleted) but it is no longer pickable.
    await expect(store.switchProfile(linh)).rejects.toThrow();
    expect(store.getSnapshot().profile.id).toBe(resetLinh.id);

    await store.switchProfile(minh);
    expect(progressOf(store)).toEqual(minhProgress);
    store.close();
  });

  it.each([
    ['M3D2', SHIPPED_M3D2_CODE],
    ['M3D3', SHIPPED_M3D3_CODE],
    ['M3D4', SHIPPED_M3D4_CODE],
    ['M3D6', SHIPPED_M3D6_CODE],
  ])('an old %s code imports into the chosen child only', async (_v, code) => {
    const store = await sharedDb()();
    const [minh, linh] = await profileIds(store);
    await store.commitSession(play(minh, 'm1'));
    const minhProgress = progressOf(store);
    await store.switchProfile(linh);
    const { records } = importOfDecodedSaveCode(decodeSaveCode(code), 50);
    await store.replaceProgress(records);

    const imported = store.getSnapshot();
    expect(learnerOf(imported.profile)).toBe('grade1');
    expect(imported.profile.nickname).toBe(NAMES.grade1);
    expect(imported.wallet.xp).toBe(records.wallet.xp);
    expect(Object.keys(imported.levelProgress).sort()).toEqual(Object.keys(records.levels).sort());
    await store.switchProfile(minh);
    expect(progressOf(store)).toEqual(minhProgress);
    store.close();
  });

  it('an import restores the code character; a reset keeps the child character', async () => {
    const store = await sharedDb()();
    await store.replaceProgress({ ...emptyProgressRecords(), avatarId: 'girl' });
    expect(store.getSnapshot().profile).toMatchObject({ learner: 'grade3', avatarId: 'girl' });
    await store.replaceProgress(emptyProgressRecords());
    expect(store.getSnapshot().profile).toMatchObject({ learner: 'grade3', avatarId: 'girl' });
    store.close();
  });

  it('a first legacy import lands in the grade-3 child, character included', async () => {
    const store = await sharedDb()();
    const legacy =
      '{"version":1,"xp":110,"coins":40,"bridge":3,"questAccepted":true,"avatar":"girl"}';
    expect(await importLegacySave(store, legacy)).toBe('imported');
    const [minh, linh] = await store.listProfiles();
    expect(store.getSnapshot().profile.id).toBe(minh?.id);
    expect(minh).toMatchObject({ nickname: NAMES.grade3, learner: 'grade3', avatarId: 'girl' });
    expect(store.getSnapshot().wallet).toEqual({ xp: 110, coins: 40, eCoins: 0 });
    await store.switchProfile(linh?.id ?? '');
    expect(store.getSnapshot().wallet).toEqual({ xp: 0, coins: 0, eCoins: 0 });
    store.close();
  });
});
