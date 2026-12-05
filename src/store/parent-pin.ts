// The device-wide parent PIN (4 digits) that confirms each real-reward delivery step. Pure: no
// DOM, no storage. The PIN itself is never stored, only a salted, iterated FNV-1a hash, so it
// does not show in plain text in localStorage. It is a cover, not a vault: 10 000 PINs are easy
// to try offline; the real limit is the lock after PIN_MAX_TRIES wrong tries.
// `crypto.subtle` is missing on a plain-http LAN address (http://192.168.x.x), hence no SHA here.

export interface ParentPinState {
  /** Absent after a "forgot PIN" reset, until a new PIN is set. */
  hash?: string;
  salt?: string;
  failedTries: number;
  /** Epoch ms until which every try is refused (0 = not locked). */
  lockedUntil: number;
  /** Epoch ms of each "forgot PIN" reset, oldest first, newest MAX_PIN_RESETS kept. */
  resets: number[];
}

export const PIN_MAX_TRIES = 5;
export const PIN_LOCK_MS = 60_000;
export const MAX_PIN_RESETS = 10;
const HASH_ROUNDS = 2000;
const HASH_PATTERN = /^[0-9a-f]{8}$/;
const SALT_PATTERN = /^[0-9a-f]{32}$/;
const PIN_PATTERN = /^\d{4}$/;

function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

const hex8 = (n: number): string => n.toString(16).padStart(8, '0');

export function hashPin(pin: string, salt: string): string {
  let h = fnv1a(`${salt}:${pin}`);
  for (let i = 1; i < HASH_ROUNDS; i++) h = fnv1a(`${hex8(h)}:${salt}:${pin}`);
  return hex8(h);
}

/** 16 random bytes as hex; `getRandomValues` exists in every context, Math.random is a last resort. */
export function newPinSalt(): string {
  let bytes: Uint8Array;
  try {
    bytes = crypto.getRandomValues(new Uint8Array(16));
  } catch {
    bytes = Uint8Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const isPinFormat = (pin: string): boolean => PIN_PATTERN.test(pin);

/** Four equal digits, or a run up or down, also around 9-0 (1234, 9876, 7890, 0987). */
export function isTrivialPin(pin: string): boolean {
  const d = [...pin].map(Number);
  const steps = d.slice(1).map((v, i) => (v - (d[i] as number) + 10) % 10);
  return [0, 1, 9].some((step) => steps.every((s) => s === step));
}

export type SetPinResult =
  | { ok: true; state: ParentPinState }
  | { ok: false; reason: 'trivial' | 'format' | 'exists' };

/** A new PIN. An existing one is replaced only with `replace` (after the old PIN was verified);
 * otherwise a set screen opened before another tab set the PIN could overwrite it. */
export function setPin(
  state: ParentPinState | undefined,
  pin: string,
  salt: string,
  options: { replace?: boolean } = {},
): SetPinResult {
  if (!isPinFormat(pin)) return { ok: false, reason: 'format' };
  if (isTrivialPin(pin)) return { ok: false, reason: 'trivial' };
  if (state?.hash && !options.replace) return { ok: false, reason: 'exists' };
  return {
    ok: true,
    state: {
      hash: hashPin(pin, salt),
      salt,
      failedTries: 0,
      lockedUntil: 0,
      resets: [...(state?.resets ?? [])],
    },
  };
}

export interface VerifyPinOutcome {
  state: ParentPinState;
  result: 'ok' | 'wrong' | 'locked' | 'no-pin';
  /** Wrong tries left before the lock (result 'wrong'). */
  triesLeft?: number;
  /** Whole seconds until the next try (result 'locked'). */
  retryInSec?: number;
}

const EMPTY: ParentPinState = { failedTries: 0, lockedUntil: 0, resets: [] };
const secondsUntil = (until: number, now: number): number => Math.ceil((until - now) / 1000);

export function verifyPin(
  state: ParentPinState | undefined,
  pin: string,
  now: number,
): VerifyPinOutcome {
  if (!state?.hash || !state.salt) return { state: state ?? EMPTY, result: 'no-pin' };
  if (state.lockedUntil > now) {
    // A clock turned back must not stretch the lock: never more than PIN_LOCK_MS from now.
    const lockedUntil = Math.min(state.lockedUntil, now + PIN_LOCK_MS);
    return {
      state: { ...state, lockedUntil },
      result: 'locked',
      retryInSec: secondsUntil(lockedUntil, now),
    };
  }
  if (hashPin(pin, state.salt) === state.hash)
    return { state: { ...state, failedTries: 0, lockedUntil: 0 }, result: 'ok' };
  const failedTries = state.failedTries + 1;
  if (failedTries >= PIN_MAX_TRIES) {
    const lockedUntil = now + PIN_LOCK_MS;
    return {
      state: { ...state, failedTries: 0, lockedUntil },
      result: 'locked',
      retryInSec: secondsUntil(lockedUntil, now),
    };
  }
  return {
    state: { ...state, failedTries, lockedUntil: 0 },
    result: 'wrong',
    triesLeft: PIN_MAX_TRIES - failedTries,
  };
}

/** "Forgot PIN": drops the PIN and the lock (works while locked) and leaves a trace. */
export function resetPin(state: ParentPinState | undefined, now: number): ParentPinState {
  return {
    failedTries: 0,
    lockedUntil: 0,
    resets: [...(state?.resets ?? []), now].slice(-MAX_PIN_RESETS),
  };
}

const isStamp = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

/** Settings field reader: well-formed pieces only; nothing worth keeping gives undefined. */
export function sanitizeParentPin(raw: unknown): ParentPinState | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  const hasPin =
    typeof r.hash === 'string' &&
    HASH_PATTERN.test(r.hash) &&
    typeof r.salt === 'string' &&
    SALT_PATTERN.test(r.salt);
  const resets = (Array.isArray(r.resets) ? r.resets.filter(isStamp) : [])
    .sort((a, b) => a - b)
    .slice(-MAX_PIN_RESETS);
  if (!hasPin && resets.length === 0) return undefined;
  const tries = r.failedTries;
  const failedTries = isStamp(tries) && tries < PIN_MAX_TRIES ? tries : 0;
  const lockedUntil = isStamp(r.lockedUntil) ? r.lockedUntil : 0;
  const pin = hasPin ? { hash: r.hash as string, salt: r.salt as string } : {};
  return { ...pin, failedTries, lockedUntil, resets };
}
