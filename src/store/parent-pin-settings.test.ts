import { describe, expect, it } from 'vitest';
import { createParentPinAccess, PARENT_PIN_STORAGE_KEY } from './parent-pin-settings';
import { createSettingsStore, SETTINGS_STORAGE_KEY, type StorageLike } from './settings-store';

const memory = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};
const SALT = '00112233445566778899aabbccddeeff';

function tab(storage: StorageLike, clock: { now: number }) {
  return createParentPinAccess(
    storage,
    () => clock.now,
    () => SALT,
  );
}

describe('parent PIN in its own storage key', () => {
  it('sets a PIN without storing its digits, then verifies it', () => {
    const storage = memory();
    const clock = { now: 1000 };
    const pin = tab(storage, clock);
    expect(pin.hasPin()).toBe(false);
    expect(pin.set('1234')).toEqual({ ok: false, reason: 'trivial' });
    expect(pin.hasPin()).toBe(false);
    expect(pin.set('0582').ok).toBe(true);
    expect(pin.hasPin()).toBe(true);
    const stored = JSON.parse(storage.data.get(PARENT_PIN_STORAGE_KEY) ?? '{}');
    expect(Object.keys(stored).sort()).toEqual([
      'failedTries',
      'hash',
      'lockedUntil',
      'resets',
      'salt',
    ]);
    expect(stored.hash).toMatch(/^[0-9a-f]{8}$/);
    expect(Object.values(stored)).not.toContain('0582');
    expect(pin.verify('0582').result).toBe('ok');
  });

  it('a lock made in one tab holds in another tab and after a reload', () => {
    const storage = memory();
    const clock = { now: 1000 };
    const a = tab(storage, clock);
    a.set('0582');
    const b = tab(storage, clock); // opened before the wrong tries: its memory has no lock
    for (let i = 0; i < 5; i++) a.verify('1111');
    expect(b.verify('0582')).toMatchObject({ result: 'locked', retryInSec: 60 });
    expect(b.lockedForSec()).toBe(60);
    clock.now += 30_000;
    expect(tab(storage, clock).verify('0582')).toMatchObject({ result: 'locked', retryInSec: 30 });
    clock.now += 30_000;
    expect(b.lockedForSec()).toBe(0);
    expect(b.verify('0582').result).toBe('ok');
  });

  it('wrong tries counted in two tabs add up', () => {
    const storage = memory();
    const clock = { now: 1000 };
    const a = tab(storage, clock);
    a.set('0582');
    const b = tab(storage, clock);
    a.verify('1111');
    a.verify('1111');
    b.verify('1111');
    b.verify('1111');
    expect(a.verify('1111').result).toBe('locked');
  });

  it('forgot PIN works while locked and leaves a trace that survives a new PIN', () => {
    const storage = memory();
    const clock = { now: 1000 };
    const a = tab(storage, clock);
    a.set('0582');
    for (let i = 0; i < 5; i++) a.verify('1111');
    clock.now = 2000;
    a.reset();
    expect(a.hasPin()).toBe(false);
    expect(a.lockedForSec()).toBe(0);
    expect(a.resets()).toEqual([2000]);
    a.set('2580');
    const reloaded = tab(storage, clock);
    expect(reloaded.resets()).toEqual([2000]);
    expect(reloaded.verify('2580').result).toBe('ok');
  });

  it('works in memory when storage is missing', () => {
    const clock = { now: 1000 };
    const pin = createParentPinAccess(
      null,
      () => clock.now,
      () => SALT,
    );
    pin.set('0582');
    expect(pin.verify('0582').result).toBe('ok');
  });

  it('a settings write from a tab opened earlier keeps the PIN, the lock and the reset trace', () => {
    const storage = memory();
    const clock = { now: 1000 };
    const staleSettings = createSettingsStore(storage);
    const b = tab(storage, clock);
    b.set('2580');
    b.reset();
    b.set('0582');
    for (let i = 0; i < 5; i++) b.verify('1111');
    staleSettings.update({ sound: false });
    const fresh = tab(storage, clock);
    expect(fresh.hasPin()).toBe(true);
    expect(fresh.lockedForSec()).toBe(60);
    expect(fresh.resets()).toEqual([1000]);
    expect(storage.data.get(SETTINGS_STORAGE_KEY) ?? '').not.toContain('parentPin');
  });

  it('a set screen opened before another tab set the PIN cannot replace it', () => {
    const storage = memory();
    const clock = { now: 1000 };
    const a = tab(storage, clock);
    const b = tab(storage, clock);
    b.set('0582');
    expect(a.set('2580')).toEqual({ ok: false, reason: 'exists' });
    expect(a.verify('0582').result).toBe('ok');
    expect(a.set('2580', { replace: true }).ok).toBe(true);
    expect(b.verify('2580').result).toBe('ok');
  });
});
