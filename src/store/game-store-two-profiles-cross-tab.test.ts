// Two tabs, two children. A tab stays on the child it holds: switching children in another tab
// never refuses its writes, and its reset or import replaces that child only. Only a held child
// that a reset or import replaced (gone from the roster) is refused and followed.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SessionDelta } from '../learning/learning-types';
import { type GameStore, openGameStore } from './game-store';
import { createMemoryGameDb } from './memory-database';
import { emptyProgressRecords } from './profile-replacement';

globalThis.__ROSTER_NICKNAMES__ = { grade3: 'Anh Thử', grade1: 'Em Thử' };

let dbCounter = 0;
const ids = (prefix: string) => {
  let n = 0;
  return () => `${prefix}-${++n}`;
};
/** Each call opens another "tab" over the same database. */
const backends: Array<[string, () => () => Promise<GameStore>]> = [
  [
    'indexeddb',
    () => {
      const dbName = `two-profiles-tabs-${++dbCounter}`;
      let tab = 0;
      return () => openGameStore({ dbName, newId: ids(`t${++tab}`), now: () => 50 });
    },
  ],
  [
    'memory',
    () => {
      const db = createMemoryGameDb();
      let tab = 0;
      return () => openGameStore({ db, newId: ids(`t${++tab}`), now: () => 50 });
    },
  ],
];

const play = (profileId: string, batchId: string, coins = 25): SessionDelta => ({
  batchId,
  profileId,
  clientTs: 1,
  v: 1,
  facts: {},
  levels: {},
  xp: 30,
  coins,
});

async function roster(store: GameStore): Promise<[string, string]> {
  const [grade3, grade1] = await store.listProfiles();
  if (!grade3 || !grade1) throw new Error('roster missing');
  return [grade3.id, grade1.id];
}

async function walletOf(open: () => Promise<GameStore>, profileId: string) {
  const reader = await open();
  await reader.switchProfile(profileId);
  // Not closed: on the memory backend every tab shares one connection.
  return reader.getSnapshot().wallet;
}

describe.each(backends)('two children in two tabs on %s', (_label, sharedDb) => {
  it('a tab keeps writing to its own child after another tab switched children', async () => {
    const open = sharedDb();
    const tabA = await open();
    const tabB = await open();
    const [minh, linh] = await roster(tabA);
    await tabA.switchProfile(linh);

    await tabB.commitSession(play(minh, 'b1'));
    expect(tabB.getSnapshot().profile.id).toBe(minh);
    expect(tabB.getSnapshot().wallet.coins).toBe(25);
    await tabA.commitSession(play(linh, 'a1', 7));
    expect(await walletOf(open, minh)).toMatchObject({ coins: 25 });
    expect(await walletOf(open, linh)).toMatchObject({ coins: 7 });
    tabA.close();
    tabB.close();
  });

  it('a reset in a tab holding one child never touches the child active elsewhere', async () => {
    const open = sharedDb();
    const tabA = await open();
    const tabB = await open();
    const [minh, linh] = await roster(tabA);
    await tabA.commitSession(play(minh, 'm1'));
    await tabB.switchProfile(linh);
    await tabB.commitSession(play(linh, 'l1', 9));

    await tabA.replaceProgress(emptyProgressRecords());
    const [newMinh, sameLinh] = await roster(tabA);
    expect(sameLinh).toBe(linh);
    expect(newMinh).not.toBe(minh);
    expect(tabA.getSnapshot().profile).toMatchObject({ id: newMinh, learner: 'grade3' });
    expect(tabA.getSnapshot().wallet.coins).toBe(0);
    expect(await walletOf(open, linh)).toMatchObject({ coins: 9 });
    tabA.close();
    tabB.close();
  });

  it('a tab whose child was replaced by a reset elsewhere is refused, then follows', async () => {
    const open = sharedDb();
    const tabA = await open();
    const tabB = await open();
    const [minh, linh] = await roster(tabA);
    await tabA.replaceProgress(emptyProgressRecords());
    const [newMinh] = await roster(tabA);

    const switched = { name: 'ProfileSwitchedError' };
    await expect(tabB.commitSession(play(minh, 'stale'))).rejects.toMatchObject(switched);
    expect(tabB.getSnapshot().profile.id).toBe(newMinh);

    const tabC = await open();
    await tabA.replaceProgress(emptyProgressRecords());
    await expect(tabC.replaceProgress(emptyProgressRecords())).rejects.toMatchObject(switched);
    const [latestMinh, sameLinh] = await roster(tabA);
    expect(latestMinh).toBe(tabA.getSnapshot().profile.id);
    expect(sameLinh).toBe(linh);
    tabA.close();
    tabB.close();
  });
});
