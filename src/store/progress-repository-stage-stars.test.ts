// A later stage can be earned before stage 1 (the workbook opens stages from the
// main book's progress), so its stars must survive with stage 1 still at zero.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SessionDelta } from '../learning/learning-types';
import { openGameStore } from './game-store';
import { decodeSaveCode, encodeSaveCodeCurrent, importOfDecodedSaveCode } from './save-code-codec';
import { migrateLevelProgress } from './save-migrations';

const AT = Date.UTC(2026, 11, 17, 15, 0, 0);

let dbCounter = 0;
const freshName = () => `stage-stars-db-${++dbCounter}`;
const ids = () => {
  let n = 0;
  return () => `id-${++n}`;
};

function session(profileId: string, batchId: string, levels: SessionDelta['levels']): SessionDelta {
  return { batchId, profileId, clientTs: 1000, v: 1, facts: {}, levels, xp: 0, coins: 0 };
}

describe('stage stars earned before stage 1', () => {
  it('keeps a stage-2 star while stage 1 has none, then merges stage 1 in', async () => {
    const store = await openGameStore({ dbName: freshName(), newId: ids() });
    const pid = store.getSnapshot().profile.id;
    await store.commitSession(
      session(pid, 'b1', { 'look-wb': { stars: 0, bestScore: 40, stageStars: [0, 3] } }),
    );
    const afterStage2 = store.getSnapshot().levelProgress['look-wb'];
    expect(afterStage2).toMatchObject({ stars: 0, stageStars: [0, 3] });
    expect(afterStage2?.stageStars[0]).toBe(afterStage2?.stars);

    await store.commitSession(session(pid, 'b2', { 'look-wb': { stars: 2, bestScore: 30 } }));
    const afterStage1 = store.getSnapshot().levelProgress['look-wb'];
    expect(afterStage1).toMatchObject({ stars: 2, stageStars: [2, 3] });
    expect(afterStage1?.stageStars[0]).toBe(afterStage1?.stars);
    store.close();
  });

  it('stores an empty stage list only when every stage is zero', async () => {
    const store = await openGameStore({ dbName: freshName(), newId: ids() });
    const pid = store.getSnapshot().profile.id;
    await store.commitSession(
      session(pid, 'b1', { 'look-wb': { stars: 0, bestScore: 0, stageStars: [0, 0] } }),
    );
    expect(store.getSnapshot().levelProgress['look-wb']).toMatchObject({
      stars: 0,
      stageStars: [],
    });
    store.close();
  });

  it('round-trips stage-2 stars with stage 1 at zero through a save code', async () => {
    const store = await openGameStore({ dbName: freshName(), newId: ids() });
    const pid = store.getSnapshot().profile.id;
    await store.commitSession(
      session(pid, 'b1', { 'look-wb': { stars: 0, bestScore: 40, stageStars: [0, 3] } }),
    );
    const code = encodeSaveCodeCurrent(store.getSnapshot(), { sound: true, music: false });
    const { records } = importOfDecodedSaveCode(decodeSaveCode(code), AT);
    expect(records.levels['look-wb']).toMatchObject({ stars: 0, stageStars: [0, 3] });
    store.close();
  });

  it('reading a stored record keeps stage-2 stars while stage 1 has none', () => {
    expect(migrateLevelProgress({ stars: 0, stageStars: [0, 3] }).stageStars).toEqual([0, 3]);
    expect(migrateLevelProgress({ stars: 0 }).stageStars).toEqual([]);
  });
});
