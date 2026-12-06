// The start counter survives the app being closed and reopened (on the iPad the
// child often does): counts live in device storage, under their own key, never
// in a save code or the store snapshot. Blocked storage falls back to memory.
import { describe, expect, it } from 'vitest';
import {
  createRunStartSeeds,
  RUN_STARTS_KEPT,
  RUN_STARTS_STORAGE_KEY,
  type StartCountStorage,
} from './run-start-seed';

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

describe('run start counter in device storage', () => {
  it('survives a reload: a new counter on the same storage keeps counting', () => {
    const storage = memoryStorage();
    const before = createRunStartSeeds(storage);
    const first = before.seedFor('p1:cec:3:7', 7);
    const second = before.seedFor('p1:cec:3:7', 7);
    const afterReload = createRunStartSeeds(storage);
    const third = afterReload.seedFor('p1:cec:3:7', 7);
    expect(first).toBe(7);
    expect(new Set([first, second, third]).size).toBe(3);
  });

  it('only a scope never started on this device keeps the base seed', () => {
    const storage = memoryStorage();
    createRunStartSeeds(storage).seedFor('p1:lesson:25:attempts:0', 99);
    expect(createRunStartSeeds(storage).seedFor('p1:lesson:25:attempts:0', 99)).not.toBe(99);
    expect(createRunStartSeeds(storage).seedFor('p1:lesson:26:attempts:0', 99)).toBe(99);
  });

  it('writes a small scope → count map under its own key', () => {
    const storage = memoryStorage();
    const seeds = createRunStartSeeds(storage);
    seeds.seedFor('a', 1);
    seeds.seedFor('a', 1);
    seeds.seedFor('b', 2);
    expect([...storage.data.keys()]).toEqual([RUN_STARTS_STORAGE_KEY]);
    expect(JSON.parse(storage.data.get(RUN_STARTS_STORAGE_KEY) ?? '')).toEqual({ a: 2, b: 1 });
  });

  it('storage that throws still varies the seed within the session', () => {
    const seeds = createRunStartSeeds(throwingStorage);
    const got = Array.from({ length: 5 }, () => seeds.seedFor('p1:cec:3:7', 7));
    expect(got[0]).toBe(7);
    expect(new Set(got).size).toBe(5);
  });

  it.each(['{"a":"x","b":-3,"c":2.5}', '{"a":', '[1,2]'])(
    'a corrupt stored value (%s) is replaced, not trusted',
    (raw) => {
      const storage = memoryStorage();
      storage.data.set(RUN_STARTS_STORAGE_KEY, raw);
      const seeds = createRunStartSeeds(storage);
      expect(seeds.seedFor('a', 5)).toBe(5);
      expect(JSON.parse(storage.data.get(RUN_STARTS_STORAGE_KEY) ?? '')).toEqual({ a: 1 });
    },
  );

  it('keeps only the newest scopes, dropping the oldest first', () => {
    const storage = memoryStorage();
    const seeds = createRunStartSeeds(storage);
    for (let i = 0; i < RUN_STARTS_KEPT + 5; i++) seeds.seedFor(`s${i}`, i);
    seeds.seedFor('s5', 5);
    const kept = Object.keys(JSON.parse(storage.data.get(RUN_STARTS_STORAGE_KEY) ?? '{}'));
    expect(kept).toHaveLength(RUN_STARTS_KEPT);
    expect(kept).not.toContain('s0');
    expect(kept).not.toContain('s4');
    expect(kept.at(-1)).toBe('s5');
    expect(kept).toContain(`s${RUN_STARTS_KEPT + 4}`);
  });
});
