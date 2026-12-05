import { describe, expect, it } from 'vitest';
import { appParentPin, createParentPinAccess } from './parent-pin-settings';
import type { StorageLike } from './settings-store';

const throwingWrites = (): StorageLike => ({
  getItem: () => null,
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
});

describe('parent PIN without working localStorage', () => {
  it('keeps the PIN and the lock across calls when storage is missing', () => {
    const clock = { now: 1000 };
    const pin = createParentPinAccess(
      null,
      () => clock.now,
      () => 'ab'.repeat(16),
    );
    expect(pin.set('0582').ok).toBe(true);
    expect(pin.hasPin()).toBe(true);
    for (let i = 0; i < 5; i++) pin.verify('9999');
    expect(pin.lockedForSec()).toBeGreaterThan(0);
  });

  it('keeps the PIN in memory when the write throws', () => {
    const pin = createParentPinAccess(
      throwingWrites(),
      () => 1000,
      () => 'cd'.repeat(16),
    );
    expect(pin.set('0582').ok).toBe(true);
    expect(pin.hasPin()).toBe(true);
    expect(pin.verify('0582').result).toBe('ok');
  });

  it('the app shares one access object, so a memory-only PIN survives between renders', () => {
    expect(appParentPin()).toBe(appParentPin());
  });
});
