// Stars of grade-1 maths through everything the store does with a child's progress: two runs of
// different stages, a switch to the other child and back, a save code carried to another device,
// and a reset. No list of levels on the way may drop them.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { DeltaLevel } from '../learning/learning-types';
import { openGameStore } from './game-store';
import type { GameStore } from './game-store-api';
import { emptyProgressRecords } from './profile-replacement';
import { decodeSaveCode, encodeSaveCodeCurrent, importOfDecodedSaveCode } from './save-code-codec';
import { learnerOf } from './save-schema';

const NOW = Date.UTC(2026, 11, 27, 9);
const audio = { sound: true, music: false };
let opened = 0;

/** A device whose tab holds the grade-1 child, and the ids of both children. */
async function grade1Device() {
  const store = await openGameStore({ dbName: `grade1-stars-${++opened}`, now: () => NOW });
  const children = await store.listProfiles();
  const idOf = (learner: string): string =>
    children.find((profile) => learnerOf(profile) === learner)?.id ?? '';
  await store.switchProfile(idOf('grade1'));
  return { store, grade1: idOf('grade1'), grade3: idOf('grade3') };
}

const playMath1 = (store: GameStore, run: DeltaLevel) =>
  store.commitSession({
    batchId: `run-${++opened}`,
    profileId: store.getSnapshot().profile.id,
    clientTs: NOW,
    v: 1,
    facts: { 'sk:g1-count-to-5': { a: 8, c: 7, ms: 64000, box: 2, seenAt: NOW } },
    levels: { math1: run },
    xp: 80,
    coins: 40,
  });

describe('grade-1 maths stars in the store', () => {
  it('stay through more runs, a switch of child and a save code to another device', async () => {
    const { store, grade1, grade3 } = await grade1Device();
    await playMath1(store, { stars: 2, bestScore: 60, stageStars: [2] });
    // The first stage of a later block opens on its own, before the stages in between.
    const later = Array.from({ length: 29 }, (_, i) => (i === 12 ? 3 : 0));
    await playMath1(store, { stars: 0, bestScore: 0, stageStars: later });
    const { levelProgress, factStats } = store.getSnapshot();
    expect(levelProgress.math1?.stageStars.slice(0, 13)).toEqual([2, ...later.slice(1, 13)]);

    await store.switchProfile(grade3);
    expect(store.getSnapshot().levelProgress.math1).toBeUndefined();
    await store.switchProfile(grade1);
    expect(store.getSnapshot()).toMatchObject({ levelProgress, factStats });

    const code = encodeSaveCodeCurrent(store.getSnapshot(), audio);
    expect(code).toMatch(/^M3D11-/);
    const { store: other } = await grade1Device();
    const { records } = importOfDecodedSaveCode(decodeSaveCode(code), NOW);
    await other.replaceProgress(records, { codeOwner: 'grade1' });
    expect(encodeSaveCodeCurrent(other.getSnapshot(), audio)).toBe(code);
    expect(other.getSnapshot().levelProgress.math1?.stageStars[12]).toBe(3);
    store.close();
    other.close();
  });

  it('go with a reset, like all of the child’s progress', async () => {
    const { store } = await grade1Device();
    await playMath1(store, { stars: 3, bestScore: 80, stageStars: [3] });
    await store.replaceProgress(emptyProgressRecords());
    expect(store.getSnapshot()).toMatchObject({ levelProgress: {}, factStats: {} });
    expect(encodeSaveCodeCurrent(store.getSnapshot(), audio)).toMatch(/^M3D8-/);
    store.close();
  });
});
