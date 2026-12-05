import { describe, expect, it } from 'vitest';
import { createParentPinAccess, type ParentPinAccess } from '../store/parent-pin-settings';
import type { StorageLike } from '../store/settings-store';
import {
  type PinEntry,
  type PinIntent,
  pressPinKey,
  startPinEntry,
  submitPin,
} from './shop-pin-entry-flow';

const memory = (): StorageLike => {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};
const clock = { now: 1000 };
function access(pin?: string): ParentPinAccess {
  const storage = memory();
  const a = createParentPinAccess(
    storage,
    () => clock.now,
    () => '00112233445566778899aabbccddeeff',
  );
  if (pin) a.set(pin);
  return a;
}
const ADVANCE: PinIntent = { kind: 'advance', entryId: 'e1', from: 'pending' };
const type = (entry: PinEntry, digits: string): PinEntry =>
  [...digits].reduce((e, d) => pressPinKey(e, d), entry);

describe('pin entry keys', () => {
  it('keeps a leading zero, takes no 5th digit, and erases backwards', () => {
    const entry = startPinEntry(ADVANCE, access('0582'));
    expect(type(entry, '0').digits).toBe('0');
    expect(type(entry, '05821').digits).toBe('0582');
    expect(pressPinKey(type(entry, '058'), 'erase').digits).toBe('05');
    expect(pressPinKey(entry, 'erase').digits).toBe('');
  });

  it('a short entry is not submitted', () => {
    const a = access('0582');
    const entry = type(startPinEntry(ADVANCE, a), '058');
    expect(submitPin(entry, a)).toEqual({ entry });
  });
});

describe('setting a PIN', () => {
  it('starts with setting when no PIN exists, and asks twice', () => {
    const a = access();
    const entry = startPinEntry(ADVANCE, a);
    expect(entry.purpose).toBe('set');
    const step = submitPin(type(entry, '0582'), a);
    expect('entry' in step && step.entry).toMatchObject({ purpose: 'set-confirm', digits: '' });
    expect(a.hasPin()).toBe(false);
    const done = 'entry' in step ? submitPin(type(step.entry, '0582'), a) : step;
    expect(done).toEqual({ done: ADVANCE, pinWasSet: true });
    expect(a.verify('0582').result).toBe('ok');
  });

  it('a second entry that does not match goes back to the first step, saving nothing', () => {
    const a = access();
    const first = submitPin(type(startPinEntry(ADVANCE, a), '0582'), a);
    const again = 'entry' in first ? submitPin(type(first.entry, '0583'), a) : first;
    expect('entry' in again && again.entry).toMatchObject({
      purpose: 'set',
      digits: '',
      notice: { kind: 'mismatch' },
    });
    expect(a.hasPin()).toBe(false);
  });

  it('a set screen gone stale (PIN set elsewhere meanwhile) turns into a check, keeping that PIN', () => {
    const a = access();
    const first = submitPin(type(startPinEntry(ADVANCE, a), '2580'), a);
    a.set('0582');
    const step = 'entry' in first ? submitPin(type(first.entry, '2580'), a) : first;
    expect('entry' in step && step.entry).toMatchObject({
      purpose: 'verify',
      digits: '',
      notice: { kind: 'exists' },
    });
    expect(a.verify('0582').result).toBe('ok');
  });

  it('a trivial PIN is refused and not saved', () => {
    const a = access();
    const step = submitPin(type(startPinEntry(ADVANCE, a), '1234'), a);
    expect('entry' in step && step.entry).toMatchObject({
      purpose: 'set',
      digits: '',
      notice: { kind: 'trivial' },
    });
    expect(a.hasPin()).toBe(false);
  });
});

describe('verifying a PIN', () => {
  it('the right PIN finishes with the intent', () => {
    const a = access('0582');
    expect(submitPin(type(startPinEntry(ADVANCE, a), '0582'), a)).toEqual({
      done: ADVANCE,
      pinWasSet: false,
    });
  });

  it('a wrong PIN says how many tries are left, then locks', () => {
    const a = access('0582');
    let entry = startPinEntry(ADVANCE, a);
    for (let left = 4; left >= 1; left--) {
      const step = submitPin(type(entry, '1111'), a);
      if (!('entry' in step)) throw new Error('should stay');
      expect(step.entry).toMatchObject({ digits: '', notice: { kind: 'wrong', triesLeft: left } });
      entry = step.entry;
    }
    const locked = submitPin(type(entry, '1111'), a);
    expect('entry' in locked && locked.entry.notice).toEqual({ kind: 'locked', retryInSec: 60 });
    expect(startPinEntry(ADVANCE, a).notice).toEqual({ kind: 'locked', retryInSec: 60 });
  });

  it('changing the PIN asks the old one first, then a new one twice', () => {
    const a = access('0582');
    const entry = startPinEntry({ kind: 'change' }, a);
    expect(entry.purpose).toBe('change-old');
    const next = submitPin(type(entry, '0582'), a);
    expect('entry' in next && next.entry).toMatchObject({ purpose: 'set', digits: '' });
    const confirm = 'entry' in next ? submitPin(type(next.entry, '2580'), a) : next;
    const done = 'entry' in confirm ? submitPin(type(confirm.entry, '2580'), a) : confirm;
    expect(done).toEqual({ done: { kind: 'change' }, pinWasSet: true });
    expect(a.verify('2580').result).toBe('ok');
  });

  it('a PIN reset in another tab turns the check into setting a new one', () => {
    const a = access('0582');
    const entry = type(startPinEntry(ADVANCE, a), '0582');
    a.reset();
    const step = submitPin(entry, a);
    expect('entry' in step && step.entry).toMatchObject({ purpose: 'set', digits: '' });
  });
});
