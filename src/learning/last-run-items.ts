// The last run of each scope: the fingerprints a run showed, per scope
// (`${profile}:daily`, `${profile}:lesson:${n}`, `${profile}:level:${levelId}:${stage}`),
// so the next run of the same scope draws around them. An item is recorded the
// moment it shows: the first item of a new run replaces the scope's list (a
// run left early still counts), and a run that showed nothing keeps the old
// one. Device-only like the start counter (run-start-seed.ts): its own
// localStorage key, never in a save code, the outbox or the store snapshot.
// Storage is re-read before every write, so two tabs only ever lose a run's
// list, never each other's scopes; blocked or full storage falls back to
// memory.
import { deviceStorage, type StartCountStorage } from './run-start-seed';

export const LAST_RUN_ITEMS_STORAGE_KEY = 'math3d.lastRunItems';
/** Scopes kept, the least recently played dropped first: two children's lessons, map stages,
 * daily runs and English stages all fit (2 x 248 at most), with room to spare. Worst case
 * about 300 KB of JSON (600 scopes x 40 fingerprints each, scope keys included). */
export const LAST_RUN_SCOPES_KEPT = 600;
/** Fingerprints kept per scope: the newest of a long run. */
export const LAST_RUN_ITEMS_KEPT = 40;

/** One run of a scope. */
export interface LastRun {
  /** What the scope's previous run showed, oldest first; fixed for this run. */
  readonly previous: readonly number[];
  /** Records a shown item; the run's first record replaces the previous list. */
  record(fp: number): void;
}

export interface LastRunItems {
  begin(scope: string): LastRun;
}

/** A run that neither avoids nor records anything (no scope). */
export const NO_LAST_RUN: LastRun = { previous: [], record: () => {} };

type Lists = Map<string, number[]>;

export function createLastRunItems(
  storage: StartCountStorage | null = deviceStorage(),
): LastRunItems {
  // Lists storage did not take (absent, blocked or full): newer than storage.
  const memory: Lists = new Map();
  return {
    begin(scope) {
      const stored = storage ? readLists(storage) : null;
      const previous = memory.get(scope) ?? stored?.get(scope) ?? [];
      let shown: number[] = [];
      return {
        previous,
        record(fp) {
          shown = [...shown.filter((x) => x !== fp), fp].slice(-LAST_RUN_ITEMS_KEPT);
          const lists = storage ? readLists(storage) : null;
          if (storage && lists) {
            touch(lists, scope, shown);
            if (writeLists(storage, lists)) {
              memory.delete(scope);
              return;
            }
          }
          touch(memory, scope, shown);
        },
      };
    },
  };
}

/**
 * `seen`, then the previous run, then this run's shown items: one list,
 * oldest first, each fingerprint kept at its newest place. The fresh draw
 * reuses the oldest first, so the previous run's items come back only after
 * every older one, and this run's never before them.
 */
export function mergeAvoid(
  seen: readonly number[],
  previous: readonly number[],
  shown: readonly number[],
): number[] {
  const all = [...seen, ...previous, ...shown];
  return all.filter((fp, i) => all.lastIndexOf(fp) === i);
}

/** The stored lists, oldest scope first; `null` when storage cannot be read. */
function readLists(storage: StartCountStorage): Lists | null {
  let raw: string | null;
  try {
    raw = storage.getItem(LAST_RUN_ITEMS_STORAGE_KEY);
  } catch {
    return null;
  }
  const lists: Lists = new Map();
  if (raw === null) return lists;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [scope, value] of Object.entries(parsed)) {
        const fps = Array.isArray(value) ? value.filter((fp) => Number.isInteger(fp)) : [];
        if (fps.length > 0) lists.set(scope, fps.slice(-LAST_RUN_ITEMS_KEPT));
      }
    }
  } catch {
    // Unreadable value: start over; the next write replaces it.
  }
  return lists;
}

function writeLists(storage: StartCountStorage, lists: Lists): boolean {
  try {
    storage.setItem(LAST_RUN_ITEMS_STORAGE_KEY, JSON.stringify(Object.fromEntries(lists)));
    return true;
  } catch {
    return false;
  }
}

/** Sets the scope's list as the newest entry and drops the oldest past the cap. */
function touch(lists: Lists, scope: string, fps: number[]): void {
  lists.delete(scope);
  lists.set(scope, fps);
  for (const oldest of lists.keys()) {
    if (lists.size <= LAST_RUN_SCOPES_KEPT) break;
    lists.delete(oldest);
  }
}

/** The app's last-run lists, kept in this device's localStorage. */
export const lastRunItems: LastRunItems = createLastRunItems();
