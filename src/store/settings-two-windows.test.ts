import { describe, expect, it } from 'vitest';
import { createSettingsStore, SETTINGS_STORAGE_KEY, type StorageLike } from './settings-store';

const shared = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};
const stored = (s: { data: Map<string, string> }) =>
  JSON.parse(s.data.get(SETTINGS_STORAGE_KEY) ?? '{}');

describe('settings in two windows', () => {
  it('toggling sound in one window keeps the quick-check mark the other just wrote', () => {
    const storage = shared();
    const a = createSettingsStore(storage);
    const b = createSettingsStore(storage);
    b.update({ quickCheckByProfile: { child1: { at: 123, pending: [] } } });
    a.update({ sound: false });
    expect(stored(storage).sound).toBe(false);
    expect(stored(storage).quickCheckByProfile.child1.at).toBe(123);
  });

  it('quick-check marks merge per child instead of replacing the whole record', () => {
    const storage = shared();
    const a = createSettingsStore(storage);
    const b = createSettingsStore(storage);
    b.update({ quickCheckByProfile: { child2: { at: 200, pending: [] } } });
    a.update({ quickCheckByProfile: { child1: { at: 100, pending: [] } } });
    expect(Object.keys(stored(storage).quickCheckByProfile).sort()).toEqual(['child1', 'child2']);
  });

  it('the language shown in this window does not change when the other window changes it', () => {
    const storage = shared();
    const a = createSettingsStore(storage);
    const b = createSettingsStore(storage);
    b.update({ lang: 'en' });
    a.update({ sound: false });
    expect(a.get().lang).toBe('vi');
    expect(stored(storage).lang).toBe('en');
    expect(stored(storage).sound).toBe(false);
  });
});
