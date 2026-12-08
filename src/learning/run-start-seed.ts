// Re-entry seed for a run's plan. The plan seeds (English: the session number,
// a lesson: its attempts total) only move once a run commits, and a run that
// is left before its first answer commits nothing, so the next start dealt the
// very same plan again. A scope never started on this device keeps the base
// seed (parity builds and pinned e2e chains stay as they are); each further
// start of the same scope mixes its start count in. The counts live in device
// storage under their own key (the app is often closed and reopened between
// starts), never in a save code or the store snapshot; blocked storage falls
// back to counting in memory.

export const RUN_STARTS_STORAGE_KEY = 'math3d.runStarts';
/** Scopes kept; the least recently started are dropped first. */
export const RUN_STARTS_KEPT = 200;

export interface StartCountStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface RunStartSeeds {
  /** The seed for one start of `scope`, given the seed the plan used so far. */
  seedFor(scope: string, base: number): number;
}

type Counts = Map<string, number>;

export function createRunStartSeeds(
  storage: StartCountStorage | null = deviceStorage(),
): RunStartSeeds {
  const memory: Counts = new Map();
  return {
    seedFor(scope, base) {
      const stored = storage ? readCounts(storage) : null;
      const n = Math.max(stored?.get(scope) ?? 0, memory.get(scope) ?? 0);
      touch(memory, scope, n + 1);
      if (storage && stored) {
        touch(stored, scope, n + 1);
        writeCounts(storage, stored);
      }
      return n === 0 ? base : mixStartCount(base, n);
    },
  };
}

/** This device's localStorage, or null where it is missing or blocked. */
export function deviceStorage(): StartCountStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** The stored counts, oldest start first; `null` when storage cannot be read. */
function readCounts(storage: StartCountStorage): Counts | null {
  let raw: string | null;
  try {
    raw = storage.getItem(RUN_STARTS_STORAGE_KEY);
  } catch {
    return null;
  }
  const counts: Counts = new Map();
  if (raw === null) return counts;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [scope, n] of Object.entries(parsed)) {
        if (Number.isInteger(n) && (n as number) > 0) counts.set(scope, n as number);
      }
    }
  } catch {
    // Unreadable value: start over; the next write replaces it.
  }
  return counts;
}

function writeCounts(storage: StartCountStorage, counts: Counts): void {
  try {
    storage.setItem(RUN_STARTS_STORAGE_KEY, JSON.stringify(Object.fromEntries(counts)));
  } catch {
    // Quota or blocked storage: the in-memory count still moves this session.
  }
}

/** Sets the scope's count as the newest entry and drops the oldest past the cap. */
function touch(counts: Counts, scope: string, n: number): void {
  counts.delete(scope);
  counts.set(scope, n);
  for (const oldest of counts.keys()) {
    if (counts.size <= RUN_STARTS_KEPT) break;
    counts.delete(oldest);
  }
}

function mixStartCount(base: number, n: number): number {
  let h = Math.imul(base ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(n, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  return h >>> 0;
}

/** The app's start counter, kept in this device's localStorage. */
export const runStartSeeds: RunStartSeeds = createRunStartSeeds();
