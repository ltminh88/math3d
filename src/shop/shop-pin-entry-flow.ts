// The parent-PIN screen of the shop as a pure state machine: set (twice), verify, or change
// (old PIN, then a new one twice). Four digits, a leading zero kept (0582 is a valid PIN).
// The PIN store re-reads the device settings on every call, so its answer is always current.
import { isPinFormat, isTrivialPin } from '../store/parent-pin';
import type { ParentPinAccess } from '../store/parent-pin-settings';
import type { RewardStatus } from '../store/reward-log';

/** What a correct PIN unlocks: one delivery step of a gift, or a PIN change. */
export type PinIntent =
  | { kind: 'advance'; entryId: string; from: RewardStatus }
  | { kind: 'change' };
export type PinPurpose = 'set' | 'set-confirm' | 'verify' | 'change-old';
export type PinNotice =
  | { kind: 'trivial' }
  | { kind: 'mismatch' }
  | { kind: 'wrong'; triesLeft: number }
  | { kind: 'locked'; retryInSec: number };

export interface PinEntry {
  readonly purpose: PinPurpose;
  readonly digits: string;
  /** The first entry of a new PIN, while it is typed again. */
  readonly first?: string;
  readonly intent: PinIntent;
  readonly notice?: PinNotice;
}

export type PinAccess = Pick<ParentPinAccess, 'hasPin' | 'lockedForSec' | 'verify' | 'set'>;
export type PinSubmit = { entry: PinEntry } | { done: PinIntent; pinWasSet: boolean };

export const PIN_LENGTH = 4;

export function startPinEntry(intent: PinIntent, access: PinAccess): PinEntry {
  if (!access.hasPin()) return { purpose: 'set', digits: '', intent };
  const purpose = intent.kind === 'change' ? 'change-old' : 'verify';
  const retryInSec = access.lockedForSec();
  return retryInSec > 0
    ? { purpose, digits: '', intent, notice: { kind: 'locked', retryInSec } }
    : { purpose, digits: '', intent };
}

/** One keypad key: a digit 0-9 or 'erase'. A key clears the last notice. */
export function pressPinKey(entry: PinEntry, key: string): PinEntry {
  const { notice: _cleared, ...rest } = entry;
  if (key === 'erase') return { ...rest, digits: entry.digits.slice(0, -1) };
  if (!/^\d$/.test(key) || entry.digits.length >= PIN_LENGTH) return entry;
  return { ...rest, digits: entry.digits + key };
}

const again = (entry: PinEntry, patch: Partial<PinEntry>): PinSubmit => {
  const { notice: _old, first: _first, ...rest } = entry;
  return { entry: { ...rest, digits: '', ...patch } };
};

export function submitPin(entry: PinEntry, access: PinAccess): PinSubmit {
  const pin = entry.digits;
  if (!isPinFormat(pin)) return { entry };
  if (entry.purpose === 'set') {
    if (isTrivialPin(pin)) return again(entry, { notice: { kind: 'trivial' } });
    return again(entry, { purpose: 'set-confirm', first: pin });
  }
  if (entry.purpose === 'set-confirm') {
    if (pin !== entry.first) return again(entry, { purpose: 'set', notice: { kind: 'mismatch' } });
    const result = access.set(pin);
    if (!result.ok) return again(entry, { purpose: 'set', notice: { kind: 'trivial' } });
    return { done: entry.intent, pinWasSet: true };
  }
  const outcome = access.verify(pin);
  if (outcome.result === 'no-pin') return again(entry, { purpose: 'set' });
  if (outcome.result === 'locked')
    return again(entry, { notice: { kind: 'locked', retryInSec: outcome.retryInSec ?? 60 } });
  if (outcome.result === 'wrong')
    return again(entry, { notice: { kind: 'wrong', triesLeft: outcome.triesLeft ?? 0 } });
  if (entry.purpose === 'change-old') return again(entry, { purpose: 'set' });
  return { done: entry.intent, pinWasSet: false };
}
