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

import { quickCheckPatch } from './quick-check-per-profile';

describe('quick check patch in two windows', () => {
  it('a patch for one child keeps the other child\u2019s newer mark from the other window', () => {
    const storage = shared();
    const a = createSettingsStore(storage);
    const b = createSettingsStore(storage);
    a.update({
      quickCheckByProfile: {
        child1: { at: 100, pending: [] },
        child2: { at: 100, pending: [] },
      },
    });
    const aAgain = createSettingsStore(storage);
    b.update(quickCheckPatch(b.get(), { id: 'child2', learner: 'grade1' } as never, { at: 999 }));
    aAgain.update(
      quickCheckPatch(aAgain.get(), { id: 'child1', learner: 'grade3' } as never, { at: 555 }),
    );
    expect(stored(storage).quickCheckByProfile.child2.at).toBe(999);
    expect(stored(storage).quickCheckByProfile.child1.at).toBe(555);
  });

  it('when writes fail, later updates keep earlier changes from this session', () => {
    const data = new Map<string, string>([
      [SETTINGS_STORAGE_KEY, JSON.stringify({ sound: true, questCollapsed: false })],
    ]);
    const storage: StorageLike = {
      getItem: (k) => data.get(k) ?? null,
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
    };
    const s = createSettingsStore(storage);
    s.update({ sound: false });
    s.update({ questCollapsed: true });
    expect(s.get().sound).toBe(false);
    expect(s.get().questCollapsed).toBe(true);
  });
});
