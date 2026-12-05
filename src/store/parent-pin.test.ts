import { describe, expect, it } from 'vitest';
import {
  hashPin,
  isTrivialPin,
  MAX_PIN_RESETS,
  newPinSalt,
  type ParentPinState,
  PIN_LOCK_MS,
  resetPin,
  sanitizeParentPin,
  setPin,
  verifyPin,
} from './parent-pin';

const SALT = '00112233445566778899aabbccddeeff';
const withPin = (pin = '0582'): ParentPinState => {
  const result = setPin(undefined, pin, SALT);
  if (!result.ok) throw new Error('setup');
  return result.state;
};

describe('hashPin', () => {
  it('is stable for the same salt and pin, and differs by salt and by pin', () => {
    expect(hashPin('0582', SALT)).toBe(hashPin('0582', SALT));
    expect(hashPin('0582', SALT)).not.toBe(hashPin('0582', 'ffeeddccbbaa99887766554433221100'));
    expect(hashPin('0582', SALT)).not.toBe(hashPin('0583', SALT));
    expect(hashPin('0582', SALT)).toMatch(/^[0-9a-f]{8}$/);
  });

  it('never contains the pin digits in the stored state', () => {
    const state = withPin('2580');
    expect(JSON.stringify(state)).not.toContain('2580');
    expect(state.hash).not.toContain('2580');
  });

  it('makes a 32-hex-digit salt, different each time', () => {
    const a = newPinSalt();
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(newPinSalt()).not.toBe(a);
  });
});

describe('isTrivialPin', () => {
  it.each([
    '0000',
    '1111',
    '9999',
    '1234',
    '0123',
    '6789',
    '9876',
    '3210',
    '4321',
    '7890',
    '8901',
    '9012',
    '0987',
    '1098',
    '2109',
  ])('rejects %s', (pin) => expect(isTrivialPin(pin)).toBe(true));
  it.each(['0582', '2580', '1357', '1123', '1235'])('accepts %s', (pin) =>
    expect(isTrivialPin(pin)).toBe(false),
  );
});

describe('setPin', () => {
  it('refuses trivial pins and pins that are not 4 digits, storing nothing', () => {
    expect(setPin(undefined, '1234', SALT)).toEqual({ ok: false, reason: 'trivial' });
    expect(setPin(undefined, '058', SALT)).toEqual({ ok: false, reason: 'format' });
    expect(setPin(undefined, '05a2', SALT)).toEqual({ ok: false, reason: 'format' });
    expect(setPin(undefined, '05821', SALT)).toEqual({ ok: false, reason: 'format' });
  });

  it('never replaces an existing PIN unless told to', () => {
    const existing = withPin('0582');
    expect(setPin(existing, '2580', SALT)).toEqual({ ok: false, reason: 'exists' });
    const replaced = setPin(existing, '2580', SALT, { replace: true });
    expect(replaced.ok && verifyPin(replaced.state, '2580', 0).result).toBe('ok');
  });

  it('keeps the reset trace and clears failures', () => {
    const before: ParentPinState = { failedTries: 3, lockedUntil: 0, resets: [5, 9] };
    const result = setPin(before, '0582', SALT);
    expect(result.ok && result.state).toMatchObject({
      salt: SALT,
      failedTries: 0,
      lockedUntil: 0,
      resets: [5, 9],
    });
  });
});

describe('verifyPin', () => {
  it('accepts the right pin with a leading zero and clears failed tries', () => {
    const state = { ...withPin('0582'), failedTries: 3 };
    const out = verifyPin(state, '0582', 1000);
    expect(out.result).toBe('ok');
    expect(out.state.failedTries).toBe(0);
  });

  it('counts wrong tries: 4 do not lock, the 5th locks for exactly 60 s', () => {
    let state = withPin();
    for (let i = 1; i <= 4; i++) {
      const out = verifyPin(state, '1111', 1000);
      expect(out).toMatchObject({ result: 'wrong', triesLeft: 5 - i });
      state = out.state;
    }
    expect(state.lockedUntil).toBe(0);
    const fifth = verifyPin(state, '1111', 1000);
    expect(fifth).toMatchObject({ result: 'locked', retryInSec: 60 });
    expect(fifth.state.lockedUntil).toBe(1000 + PIN_LOCK_MS);
    expect(fifth.state.failedTries).toBe(0);
  });

  it('refuses even the right pin while locked, then lets it in after 60 s', () => {
    const locked = { ...withPin(), lockedUntil: 61_000 };
    const during = verifyPin(locked, '0582', 31_000);
    expect(during).toMatchObject({ result: 'locked', retryInSec: 30 });
    expect(during.state.lockedUntil).toBe(61_000);
    expect(verifyPin(locked, '0582', 60_999).result).toBe('locked');
    expect(verifyPin(locked, '0582', 61_000).result).toBe('ok');
  });

  it('a clock turned back cannot stretch the lock past 60 s', () => {
    const locked = { ...withPin(), lockedUntil: 10_000_000 };
    const out = verifyPin(locked, '0582', 1000);
    expect(out).toMatchObject({ result: 'locked', retryInSec: 60 });
    expect(out.state.lockedUntil).toBe(1000 + PIN_LOCK_MS);
  });

  it('says no-pin when none is set', () => {
    expect(verifyPin(undefined, '0582', 0).result).toBe('no-pin');
    expect(verifyPin({ failedTries: 0, lockedUntil: 0, resets: [1] }, '0582', 0).result).toBe(
      'no-pin',
    );
  });
});

describe('resetPin', () => {
  it('clears the pin and the lock, and appends a trace even while locked', () => {
    const locked = { ...withPin(), failedTries: 2, lockedUntil: 99_000 };
    const out = resetPin(locked, 5000);
    expect(out).toEqual({ failedTries: 0, lockedUntil: 0, resets: [5000] });
    expect(verifyPin(out, '0582', 6000).result).toBe('no-pin');
  });

  it('keeps only the newest 10 traces', () => {
    let state: ParentPinState | undefined;
    for (let i = 1; i <= 12; i++) state = resetPin(state, i * 1000);
    expect(state?.resets).toHaveLength(MAX_PIN_RESETS);
    expect(state?.resets[0]).toBe(3000);
    expect(state?.resets.at(-1)).toBe(12_000);
  });
});

describe('sanitizeParentPin', () => {
  it('keeps a well-formed state', () => {
    const state = { ...withPin(), failedTries: 2, lockedUntil: 7000, resets: [1, 2] };
    expect(sanitizeParentPin(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it('drops broken pieces', () => {
    expect(sanitizeParentPin(undefined)).toBeUndefined();
    expect(sanitizeParentPin('x')).toBeUndefined();
    expect(sanitizeParentPin({ hash: 'zz', salt: SALT, failedTries: 0, lockedUntil: 0 })).toBe(
      undefined,
    );
    const good = withPin();
    expect(sanitizeParentPin({ ...good, salt: 'short' })).toBeUndefined();
    expect(sanitizeParentPin({ ...good, failedTries: -1, lockedUntil: -5 })).toEqual({
      ...good,
      failedTries: 0,
      lockedUntil: 0,
    });
    expect(sanitizeParentPin({ ...good, failedTries: 9 })?.failedTries).toBe(0);
    expect(sanitizeParentPin({ ...good, resets: [3, 'x', -1, 1.5, 2] })?.resets).toEqual([2, 3]);
  });

  it('keeps a reset trace with no pin set', () => {
    expect(sanitizeParentPin({ resets: [4] })).toEqual({
      failedTries: 0,
      lockedUntil: 0,
      resets: [4],
    });
  });
});
