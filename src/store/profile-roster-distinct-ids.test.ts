import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import { createMemoryGameDb } from './memory-database';
import { learnerOf } from './save-schema';

/** An id generator that repeats `first` `repeats` times before giving fresh ids. */
function repeatingIds(first: string, repeats: number): () => string {
  let calls = 0;
  let fresh = 0;
  return () => {
    calls += 1;
    return calls <= repeats ? first : `fresh-${++fresh}`;
  };
}

describe('roster ids stay distinct', () => {
  it('a generator that repeats the first id never merges the two children', async () => {
    const store = await openGameStore({
      db: createMemoryGameDb(),
      newId: repeatingIds('pinned', 3),
      now: () => 50,
    });
    const profiles = await store.listProfiles();
    expect(profiles.map((p) => learnerOf(p))).toEqual(['grade3', 'grade1']);
    expect(new Set(profiles.map((p) => p.id)).size).toBe(2);
    expect(store.getSnapshot().profile.id).toBe('pinned');
    expect(learnerOf(store.getSnapshot().profile)).toBe('grade3');
  });

  it('a generator that never gives a second id is refused, not merged', async () => {
    await expect(
      openGameStore({ db: createMemoryGameDb(), newId: () => 'stuck', now: () => 50 }),
    ).rejects.toThrow(/distinct/);
  });
});
