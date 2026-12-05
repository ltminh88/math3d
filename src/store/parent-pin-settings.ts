// The device parent PIN in its own localStorage key, read and written only here. It is kept out
// of `math3d.settings` on purpose: every tab rewrites that whole blob from its memory, so a tab
// opened earlier would wipe the PIN, the lock and the reset trace. Every call re-reads the key,
// so a lock or a wrong try made in another tab (or before a reload) always counts.
import {
  newPinSalt,
  type ParentPinState,
  resetPin,
  type SetPinResult,
  sanitizeParentPin,
  setPin,
  type VerifyPinOutcome,
  verifyPin,
} from './parent-pin';
import { defaultStorage, type StorageLike } from './settings-store';

export const PARENT_PIN_STORAGE_KEY = 'math3d.parentPin';

export interface ParentPinAccess {
  hasPin(): boolean;
  /** Seconds left on the wrong-try lock (0 = not locked). */
  lockedForSec(): number;
  verify(pin: string): VerifyPinOutcome;
  /** Refuses (`exists`) to replace a PIN unless `replace` (the old PIN was just verified). */
  set(pin: string, options?: { replace?: boolean }): SetPinResult;
  /** "Forgot PIN": drops the PIN and the lock, leaves a reset trace. */
  reset(): void;
  /** Reset times, oldest first. */
  resets(): readonly number[];
}

export function createParentPinAccess(
  storage: StorageLike | null = defaultStorage(),
  now: () => number = Date.now,
  salt: () => string = newPinSalt,
): ParentPinAccess {
  // Private mode or blocked storage: the PIN lives in this tab's memory only.
  let memory: ParentPinState | undefined;
  let writeFailed = false;
  const fresh = (): ParentPinState | undefined => {
    if (writeFailed) return memory;
    try {
      if (storage) {
        const stored = storage.getItem(PARENT_PIN_STORAGE_KEY);
        return stored === null ? undefined : sanitizeParentPin(JSON.parse(stored));
      }
    } catch {
      // unreadable or corrupt: fall back to memory
    }
    return memory;
  };
  const save = (state: ParentPinState) => {
    memory = state;
    try {
      storage?.setItem(PARENT_PIN_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota or private mode: keep working in memory
      writeFailed = true;
    }
  };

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
    set(pin, options) {
      const result = setPin(fresh(), pin, salt(), options);
      if (result.ok) save(result.state);
      return result;
    },
    reset: () => save(resetPin(fresh(), now())),
    resets: () => fresh()?.resets ?? [],
  };
}

/** The app's parent PIN (localStorage). */
let app: ParentPinAccess | undefined;
export const appParentPin = (): ParentPinAccess => {
  app ??= createParentPinAccess();
  return app;
};
