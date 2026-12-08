// Pack storage (Phase 3B): the pack's own IndexedDB database — never the game
// store, never the save code. Keeps the passphrase (for refresh) and the pack
// (so it works offline). When IndexedDB is blocked (private mode), the pack
// lives in memory for the session instead. A 401 clears the stored passphrase
// (the caller does that); the pack itself stays for offline play.
// Two-modes Phase 1: one record per book, keyed by the book's pack key —
// CEC keeps `'current'` (an old record under it still loads as CEC).
import type { EnglishPack } from '../english-types';

export interface StoredEnglishPack {
  readonly passphrase: string;
  readonly pack: EnglishPack;
  /** Stages whose `images` part did not load last time (asked again on the next load). */
  readonly missingImageStages?: readonly number[];
}

const storedOf = (
  passphrase: string,
  pack: EnglishPack,
  missingImageStages?: readonly number[],
): StoredEnglishPack =>
  missingImageStages?.length
    ? { passphrase, pack, missingImageStages: [...missingImageStages] }
    : { passphrase, pack };

export interface PackStore {
  save(
    passphrase: string,
    pack: EnglishPack,
    missingImageStages?: readonly number[],
  ): Promise<void>;
  load(): Promise<StoredEnglishPack | null>;
  /** 401: forget the passphrase; the pack stays for offline play. */
  clearPassphrase(): Promise<void>;
  clear(): Promise<void>;
}

/** Session-only store (fallback when IndexedDB is blocked; also the test store). */
export function createMemoryPackStore(): PackStore {
  let stored: StoredEnglishPack | null = null;
  return {
    async save(passphrase, pack, missingImageStages) {
      stored = storedOf(passphrase, pack, missingImageStages);
    },
    async load() {
      return stored;
    },
    async clearPassphrase() {
      if (stored) stored = storedOf('', stored.pack, stored.missingImageStages);
    },
    async clear() {
      stored = null;
    },
  };
}

const DB_NAME = 'english-pack-db';
const STORE_NAME = 'pack';
/** The default IndexedDB key: CEC's `'current'` (back-compat). */
const DEFAULT_PACK_KEY = 'current';

/** WebKit (every iPad browser) can leave an IndexedDB open without any event. */
const OPEN_TIMEOUT_MS = 5000;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let gaveUp = false;
    const giveUp = (reason: string) => {
      gaveUp = true;
      reject(new Error(reason));
    };
    const timer = setTimeout(() => giveUp('indexedDB open timed out'), OPEN_TIMEOUT_MS);
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      if (gaveUp) request.result.close();
      else resolve(request.result);
    };
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error ?? new Error('indexedDB open failed'));
    };
    request.onblocked = () => {
      clearTimeout(timer);
      giveUp('indexedDB open blocked');
    };
  });
}

function idbRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('indexedDB request failed'));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('indexedDB transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('indexedDB transaction aborted'));
  });
}

/** IndexedDB store (browser only; throws when IndexedDB is unavailable). */
export function createIndexedDbPackStore(packKey = DEFAULT_PACK_KEY): PackStore {
  const loadStored = async (): Promise<StoredEnglishPack | null> => {
    const db = await openDb();
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(packKey);
      const value = await idbRequest(request);
      await txDone(tx);
      return (value ?? null) as StoredEnglishPack | null;
    } finally {
      db.close();
    }
  };
  const saveStored = async (value: StoredEnglishPack): Promise<void> => {
    const db = await openDb();
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, packKey);
      await txDone(tx);
    } finally {
      db.close();
    }
  };
  const deleteStored = async (): Promise<void> => {
    const db = await openDb();
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(packKey);
      await txDone(tx);
    } finally {
      db.close();
    }
  };
  return {
    save: (passphrase, pack, missingImageStages) =>
      saveStored(storedOf(passphrase, pack, missingImageStages)),
    load: loadStored,
    async clearPassphrase() {
      const stored = await loadStored();
      if (stored) await saveStored(storedOf('', stored.pack, stored.missingImageStages));
    },
    clear: deleteStored,
  };
}

/**
 * Open the real store, falling back to memory when IndexedDB is blocked or
 * missing (private mode, old browsers, unit tests under node).
 */
export async function openPackStore(packKey = DEFAULT_PACK_KEY): Promise<PackStore> {
  if (typeof indexedDB === 'undefined') return createMemoryPackStore();
  try {
    const store = createIndexedDbPackStore(packKey);
    await store.load();
    return store;
  } catch {
    return createMemoryPackStore();
  }
}
