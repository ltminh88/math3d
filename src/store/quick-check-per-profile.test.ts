// The quick check (Phase 5B) is per child: one child's finished or half-done check never hides
// or seeds the other's. A device's check from before the two profiles belongs to grade 3.
import { describe, expect, it } from 'vitest';
import { quickCheckDue } from '../learning/quick-check-plan';
import { quickCheckPatch, quickCheckStateOf } from './quick-check-per-profile';
import { newProfile, type Profile } from './save-schema';
import { createSettingsStore, SETTINGS_STORAGE_KEY, type StorageLike } from './settings-store';

const memoryStorage = (initial: Record<string, string> = {}): StorageLike => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
};
const minh: Profile = { ...newProfile('p-grade3', 'child'), learner: 'grade3' };
const linh: Profile = { ...newProfile('p-grade1', 'child'), learner: 'grade1' };
const DAY = 24 * 60 * 60 * 1000;
const NOW = 100 * DAY;

describe('quick check per child', () => {
  it("a device's earlier check belongs to grade 3; grade 1 starts fresh", () => {
    const storage = memoryStorage({
      [SETTINGS_STORAGE_KEY]: JSON.stringify({ quickCheckAt: NOW, quickCheckPending: ['a'] }),
    });
    const settings = createSettingsStore(storage).get();
    expect(quickCheckStateOf(settings, minh)).toEqual({ at: NOW, pending: ['a'] });
    expect(quickCheckStateOf(settings, linh)).toEqual({});
  });

  it("one child's finished or half-done check neither hides nor seeds the other's", () => {
    const storage = memoryStorage();
    const store = createSettingsStore(storage);
    store.update(quickCheckPatch(store.get(), minh, { at: NOW, pending: ['b'] }));
    const linhState = quickCheckStateOf(store.get(), linh);
    expect(quickCheckDue(linhState.at, NOW)).toBe(true);
    expect(linhState.pending ?? []).toEqual([]);

    store.update(quickCheckPatch(store.get(), linh, { pending: ['c'] }));
    const reloaded = createSettingsStore(storage).get();
    expect(quickCheckStateOf(reloaded, minh)).toEqual({ at: NOW, pending: ['b'] });
    expect(quickCheckDue(quickCheckStateOf(reloaded, minh).at, NOW)).toBe(false);
    expect(quickCheckStateOf(reloaded, linh)).toEqual({ pending: ['c'] });
  });

  it('saving only the pending probes keeps the earlier stamp of the same child', () => {
    const storage = memoryStorage({
      [SETTINGS_STORAGE_KEY]: JSON.stringify({ quickCheckAt: NOW, quickCheckPending: ['a'] }),
    });
    const store = createSettingsStore(storage);
    store.update(quickCheckPatch(store.get(), minh, { pending: ['d'] }));
    expect(quickCheckStateOf(store.get(), minh)).toEqual({ at: NOW, pending: ['d'] });
  });

  it('drops malformed per-child entries on read', () => {
    const storage = memoryStorage({
      [SETTINGS_STORAGE_KEY]: JSON.stringify({
        quickCheckByProfile: { [linh.id]: { at: 'x', pending: [1] }, [minh.id]: 5 },
      }),
    });
    const settings = createSettingsStore(storage).get();
    expect(quickCheckStateOf(settings, linh)).toEqual({});
    expect(quickCheckStateOf(settings, minh)).toEqual({});
  });
});
