// The last-run lists survive the app being closed and reopened: they live in
// device storage under their own key, never in a save code or the store
// snapshot. Blocked or full storage falls back to memory.
import { describe, expect, it } from 'vitest';
import {
  createLastRunItems,
  LAST_RUN_ITEMS_STORAGE_KEY,
  LAST_RUN_SCOPES_KEPT,
} from './last-run-items';
import type { StartCountStorage } from './run-start-seed';

function memoryStorage(): StartCountStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

const throwingStorage: StartCountStorage = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
};

const stored = (storage: { data: Map<string, string> }): Record<string, number[]> =>
  JSON.parse(storage.data.get(LAST_RUN_ITEMS_STORAGE_KEY) ?? '{}');

describe('last-run lists in device storage', () => {
  it('survive a reload: a new store on the same storage reads the last run', () => {
    const storage = memoryStorage();
    const run = createLastRunItems(storage).begin('p1:lesson:5');
    run.record(11);
    run.record(12);
    expect(createLastRunItems(storage).begin('p1:lesson:5').previous).toEqual([11, 12]);
  });

  it('write one scope → list map under their own key', () => {
    const storage = memoryStorage();
    const items = createLastRunItems(storage);
    items.begin('p1:daily').record(1);
    items.begin('p1:lesson:5').record(2);
    expect([...storage.data.keys()]).toEqual([LAST_RUN_ITEMS_STORAGE_KEY]);
    expect(stored(storage)).toEqual({ 'p1:daily': [1], 'p1:lesson:5': [2] });
  });

  it('a run that showed nothing writes nothing', () => {
    const storage = memoryStorage();
    createLastRunItems(storage).begin('p1:daily');
    expect(storage.data.size).toBe(0);
  });

  it('two tabs on one storage keep each other’s scopes (re-read before every write)', () => {
    const storage = memoryStorage();
    const tabA = createLastRunItems(storage);
    const tabB = createLastRunItems(storage);
    const runA = tabA.begin('p1:lesson:5');
    const runB = tabB.begin('p1:lesson:6');
    runA.record(1);
    runB.record(2);
    runA.record(3);
    expect(stored(storage)).toEqual({ 'p1:lesson:5': [1, 3], 'p1:lesson:6': [2] });
  });

  it(`keeps the ${LAST_RUN_SCOPES_KEPT} most recently played scopes, dropping the oldest`, () => {
    const storage = memoryStorage();
    const items = createLastRunItems(storage);
    for (let i = 0; i <= LAST_RUN_SCOPES_KEPT; i++) items.begin(`s${i}`).record(i);
    const kept = Object.keys(stored(storage));
    expect(kept).toHaveLength(LAST_RUN_SCOPES_KEPT);
    expect(kept).not.toContain('s0');
    expect(kept.at(-1)).toBe(`s${LAST_RUN_SCOPES_KEPT}`);
    items.begin('s1').record(99);
    expect(Object.keys(stored(storage)).at(-1)).toBe('s1');
    expect(items.begin('s0').previous).toEqual([]);
  });

  it.each(['{"a":', '[1,2]', 'null', '7', '{"s":"x"}'])(
    'a corrupt stored value (%s) reads as empty and is replaced',
    (raw) => {
      const storage = memoryStorage();
      storage.data.set(LAST_RUN_ITEMS_STORAGE_KEY, raw);
      const items = createLastRunItems(storage);
      const run = items.begin('s');
      expect(run.previous).toEqual([]);
      run.record(5);
      expect(stored(storage)).toEqual({ s: [5] });
    },
  );

  it('keeps only whole numbers from a damaged list', () => {
    const storage = memoryStorage();
    storage.data.set(LAST_RUN_ITEMS_STORAGE_KEY, '{"s":[1,"2",3.5,null,4],"t":[]}');
    expect(createLastRunItems(storage).begin('s').previous).toEqual([1, 4]);
    expect(createLastRunItems(storage).begin('t').previous).toEqual([]);
  });

  it('storage that throws still remembers the last run within the session', () => {
    const items = createLastRunItems(throwingStorage);
    const run = items.begin('p1:daily');
    run.record(1);
    run.record(2);
    expect(items.begin('p1:daily').previous).toEqual([1, 2]);
  });

  it('full storage (reads, cannot write) keeps the newest list in memory', () => {
    const storage = memoryStorage();
    createLastRunItems(storage).begin('s').record(1);
    const full = { ...storage, setItem: throwingStorage.setItem };
    const items = createLastRunItems(full);
    items.begin('s').record(2);
    expect(items.begin('s').previous).toEqual([2]);
    expect(stored(storage)).toEqual({ s: [1] });
  });

  it('full storage that frees up again: the stored list wins over the memory copy', () => {
    const storage = memoryStorage();
    let full = true;
    const flaky: StartCountStorage = {
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        if (full) throw new Error('QuotaExceededError');
        storage.setItem(key, value);
      },
    };
    const items = createLastRunItems(flaky);
    items.begin('s').record(1);
    full = false;
    items.begin('s').record(2);
    expect(items.begin('s').previous).toEqual([2]);
    expect(stored(storage)).toEqual({ s: [2] });
  });

  it('a stored list longer than the cap reads back as its newest items', () => {
    const storage = memoryStorage();
    const long = Array.from({ length: 45 }, (_, i) => i);
    storage.data.set(LAST_RUN_ITEMS_STORAGE_KEY, JSON.stringify({ s: long }));
    expect(createLastRunItems(storage).begin('s').previous).toEqual(long.slice(-40));
  });

  it('no storage at all (node, private mode) keeps the lists in memory', () => {
    const items = createLastRunItems(null);
    items.begin('s').record(3);
    expect(items.begin('s').previous).toEqual([3]);
  });
});
