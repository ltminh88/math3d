// Two fixed child profiles (two-child-profiles plan, phase 1): the device's existing progress
// becomes the older child's profile, the younger child's profile starts empty. The migration
// runs in one transaction, never deletes or rewrites a progress row, and is idempotent.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import { type GameDb, openGameDb } from './idb-database';
import { createMemoryGameDb } from './memory-database';
import { writeReplacementProfile } from './profile-replacement';
import { ensureTwoProfiles, readRosterProfiles } from './profile-roster';
import { decodeSaveCode, importOfDecodedSaveCode } from './save-code-codec';
import { SHIPPED_M3D6_CODE } from './save-code-shipped-m3d6-fixture';
import {
  learnerOf,
  META_ACTIVE_PROFILE,
  META_PROFILE_ROSTER,
  metaRewardWeekKey,
  metaSessionCountKey,
  newProfile,
} from './save-schema';
import { inTransaction } from './store-transaction';

// Stand-in names: real names never appear in tests (the repository is public).
const NAMES = { grade3: 'Anh Thử', grade1: 'Em Thử' };
globalThis.__ROSTER_NICKNAMES__ = NAMES;

let dbCounter = 0;
const freshName = () => `roster-db-${++dbCounter}`;
const ids = (prefix = 'id') => {
  let n = 0;
  return () => `${prefix}-${++n}`;
};
const OLD_ID = 'old-guest';
const STORES = [
  'profiles',
  'factStats',
  'levelProgress',
  'wallet',
  'ownedCosmetics',
  'meta',
  'outbox',
] as const;

/** A pre-roster device: one guest profile holding the shipped M3D6 save plus outbox/reward rows. */
async function seedPreRosterDevice(db: GameDb): Promise<void> {
  const { records } = importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D6_CODE), 1);
  await inTransaction(db, async (tx) => {
    await writeReplacementProfile(tx, OLD_ID, { ...records, avatarId: 'girl' }, 1);
    await tx.objectStore('meta').put({ key: metaRewardWeekKey(OLD_ID), value: { week: 20341 } });
    await tx.objectStore('meta').put({ key: metaSessionCountKey(OLD_ID), value: 9 });
    await tx.objectStore('outbox').add({
      batchId: 'b-old',
      profileId: OLD_ID,
      createdAt: 1,
      payload: {
        batchId: 'b-old',
        profileId: OLD_ID,
        clientTs: 1,
        v: 1,
        facts: {},
        levels: {},
        xp: 1,
        coins: 1,
      },
    });
  });
}

async function dump(db: GameDb): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {};
  for (const name of STORES) out[name] = await db.getAll(name);
  return out;
}

const rowsOf = (rows: unknown[], profileId: string) =>
  rows.filter((r) => (r as { profileId?: string }).profileId === profileId);

describe('ensureTwoProfiles', () => {
  it('turns the existing progress into the grade-3 child without changing a row; grade 1 starts empty', async () => {
    const db = await openGameDb({ name: freshName() });
    await seedPreRosterDevice(db);
    const before = await dump(db);

    const roster = await ensureTwoProfiles(db, ids('new'));
    expect(roster).toEqual({ v: 1, grade3: OLD_ID, grade1: 'new-1' });
    const after = await dump(db);

    for (const name of ['factStats', 'levelProgress', 'ownedCosmetics', 'outbox'] as const) {
      expect(rowsOf(after[name] ?? [], OLD_ID)).toEqual(rowsOf(before[name] ?? [], OLD_ID));
      expect(rowsOf(after[name] ?? [], 'new-1')).toEqual([]);
    }
    expect(rowsOf(before.factStats ?? [], OLD_ID).length).toBeGreaterThan(0);
    expect(rowsOf(before.ownedCosmetics ?? [], OLD_ID).length).toBe(6);
    expect(rowsOf(after.wallet ?? [], OLD_ID)).toEqual(rowsOf(before.wallet ?? [], OLD_ID));
    expect(rowsOf(after.wallet ?? [], 'new-1')).toEqual([
      { profileId: 'new-1', coins: 0, eCoins: 0, xp: 0 },
    ]);
    // Every meta row of the old device survives unchanged; only the roster row is new.
    const added = (after.meta ?? []).filter(
      (m) => !(before.meta ?? []).some((b) => JSON.stringify(b) === JSON.stringify(m)),
    );
    expect(added).toEqual([{ key: META_PROFILE_ROSTER, value: roster }]);

    const [minh, linh] = await readRosterProfiles(db);
    const oldProfile = (before.profiles ?? [])[0] as ReturnType<typeof newProfile>;
    expect(minh).toEqual({
      ...oldProfile,
      kind: 'child',
      nickname: NAMES.grade3,
      learner: 'grade3',
    });
    // The in-game character is the child's own choice: the migration keeps it.
    expect(minh?.avatarId).toBe('girl');
    expect(linh).toMatchObject({
      id: 'new-1',
      kind: 'child',
      nickname: NAMES.grade1,
      learner: 'grade1',
      avatarId: 'girl',
    });
    expect((await db.get('meta', META_ACTIVE_PROFILE))?.value).toBe(OLD_ID);
    db.close();
  });

  it('is idempotent: a second run writes nothing and creates no third profile', async () => {
    const db = await openGameDb({ name: freshName() });
    await seedPreRosterDevice(db);
    await ensureTwoProfiles(db, ids('a'));
    const once = await dump(db);
    expect(await ensureTwoProfiles(db, ids('b'))).toEqual({ v: 1, grade3: OLD_ID, grade1: 'a-1' });
    expect(await dump(db)).toEqual(once);
    expect(once.profiles).toHaveLength(2);
    db.close();
  });

  it('two tabs opening at once still end with exactly two profiles', async () => {
    const dbName = freshName();
    const seed = await openGameDb({ name: dbName });
    await seedPreRosterDevice(seed);
    seed.close();
    const [tabA, tabB] = await Promise.all([
      openGameStore({ dbName, newId: ids('a') }),
      openGameStore({ dbName, newId: ids('b') }),
    ]);
    const db = await openGameDb({ name: dbName });
    expect(await db.getAll('profiles')).toHaveLength(2);
    expect(await db.getAll('wallet')).toHaveLength(2);
    expect(tabA.getSnapshot().profile.id).toBe(OLD_ID);
    expect(tabB.getSnapshot().profile.id).toBe(OLD_ID);
    expect((await tabA.listProfiles()).map((p) => p.id)).toEqual(
      (await tabB.listProfiles()).map((p) => p.id),
    );
    tabA.close();
    tabB.close();
    db.close();
  });

  it('a fresh device gets both profiles, grade 3 active, both wallets empty', async () => {
    const store = await openGameStore({ db: createMemoryGameDb(), newId: ids() });
    const profiles = await store.listProfiles();
    expect(profiles.map((p) => [p.nickname, learnerOf(p), p.avatarId])).toEqual([
      [NAMES.grade3, 'grade3', 'boy'],
      [NAMES.grade1, 'grade1', 'girl'],
    ]);
    expect(store.getSnapshot().profile.id).toBe(profiles[0]?.id);
    expect(store.getSnapshot().wallet).toEqual({ coins: 0, eCoins: 0, xp: 0 });
    store.close();
  });

  it('with a roster, an active profile outside it is not adopted: grade 3 is active again', async () => {
    const db = await openGameDb({ name: freshName() });
    const roster = await ensureTwoProfiles(db, ids());
    await inTransaction(db, async (tx) => {
      await tx.objectStore('profiles').put(newProfile('from-old-tab'));
      await tx.objectStore('meta').put({ key: META_ACTIVE_PROFILE, value: 'from-old-tab' });
    });
    expect(await ensureTwoProfiles(db, ids('x'))).toEqual(roster);
    expect((await db.get('meta', META_ACTIVE_PROFILE))?.value).toBe(roster.grade3);
    expect((await readRosterProfiles(db)).map((p) => p.id)).toEqual([roster.grade3, roster.grade1]);
    // Nothing is deleted: the outside profile's row is still there.
    expect(await db.get('profiles', 'from-old-tab')).toBeDefined();
    db.close();
  });
});

describe('learnerOf', () => {
  it('reads a profile stored before the learner field as grade3', () => {
    expect(learnerOf(newProfile('p'))).toBe('grade3');
    expect(learnerOf({ ...newProfile('p'), learner: 'grade1' })).toBe('grade1');
    expect(learnerOf({ ...newProfile('p'), learner: 'bogus' as never })).toBe('grade3');
  });
});
