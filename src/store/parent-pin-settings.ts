// The parent PIN kept in the device settings (`math3d.settings`). Tabs keep their settings in
// memory and never hear about each other's writes, so every call re-reads the stored copy
// first: a lock or a wrong try made in another tab (or before a reload) always counts.
import { appSettings } from './app-settings';
import {
  newPinSalt,
  type ParentPinState,
  resetPin,
  type SetPinResult,
  setPin,
  type VerifyPinOutcome,
  verifyPin,
} from './parent-pin';
import {
  defaultStorage,
  SETTINGS_STORAGE_KEY,
  type SettingsStore,
  type StorageLike,
  sanitizeSettings,
} from './settings-store';

export interface ParentPinAccess {
  hasPin(): boolean;
  /** Seconds left on the wrong-try lock (0 = not locked). */
  lockedForSec(): number;
  verify(pin: string): VerifyPinOutcome;
  set(pin: string): SetPinResult;
  /** "Forgot PIN": drops the PIN and the lock, leaves a reset trace. */
  reset(): void;
  /** Reset times, oldest first. */
  resets(): readonly number[];
}

export function createParentPinAccess(
  settings: SettingsStore,
  storage: StorageLike | null = defaultStorage(),
  now: () => number = Date.now,
  salt: () => string = newPinSalt,
): ParentPinAccess {
  const fresh = (): ParentPinState | undefined => {
    try {
      const stored = storage?.getItem(SETTINGS_STORAGE_KEY);
      if (stored) return sanitizeSettings(JSON.parse(stored)).parentPin;
    } catch {
      // unreadable storage: the in-memory copy is all there is
    }
    return settings.get().parentPin;
  };
  const save = (parentPin: ParentPinState) => settings.update({ parentPin });

  return {
    hasPin: () => fresh()?.hash !== undefined,
    lockedForSec() {
      const state = fresh();
      if (!state?.hash) return 0;
      const outcome = verifyPin(state, '', now());
      return outcome.result === 'locked' ? (outcome.retryInSec ?? 0) : 0;
    },
    verify(pin) {
      const outcome = verifyPin(fresh(), pin, now());
      if (outcome.result !== 'no-pin') save(outcome.state);
      return outcome;
    },
    set(pin) {
      const result = setPin(fresh(), pin, salt());
      if (result.ok) save(result.state);
      return result;
    },
    reset: () => void save(resetPin(fresh(), now())),
    resets: () => fresh()?.resets ?? [],
  };
}

/** The app's parent PIN (device settings in localStorage). */
export const appParentPin = (): ParentPinAccess => createParentPinAccess(appSettings);
