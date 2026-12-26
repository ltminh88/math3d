// The answers of a run lie on the device from the first one on, until they are in the store.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SessionResult } from '../learning/session-recorder';
import {
  forgetRunInHand,
  keepRunInHand,
  RUNS_IN_HAND_KEPT,
  RUNS_IN_HAND_STORAGE_KEY,
  runsInHand,
  unlessPlayed,
} from './run-in-hand';

const run = (batchId: string, coins = 5): SessionResult => ({
  delta: {
    batchId,
    profileId: 'p1',
    clientTs: 1000,
    v: 1,
    facts: { 'mul:2x3': { a: 1, c: 1, ms: 900, box: 2, seenAt: 1000 } },
    levels: {},
    xp: 10,
    coins,
  },
  local: { 'mul:2x3': { streak: 1, fluent: true, errs: [], recent: 1, recentCount: 1, seen: [7] } },
});

/** The browser's locks by name: held until the promise of the holder settles. */
function stubLocks() {
  const held = new Set<string>();
  const request = vi.fn(async (name: string, a: unknown, b?: unknown) => {
    const job = (b ?? a) as () => Promise<void>;
    const { signal } = (b ? a : {}) as { signal?: AbortSignal };
    while (held.has(name)) {
      signal?.throwIfAborted();
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    held.add(name);
    try {
      await job();
    } finally {
      held.delete(name);
    }
  });
  vi.stubGlobal('navigator', { locks: { request } });
  return held;
}

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
});
afterEach(() => {
  for (const { delta } of runsInHand()) forgetRunInHand(delta.batchId);
  vi.unstubAllGlobals();
});

describe('a run in hand', () => {
  it('is kept whole, its newest state only', () => {
    keepRunInHand(run('a', 5));
    keepRunInHand(run('a', 10));
    expect(runsInHand()).toEqual([run('a', 10)]);
  });

  it('is gone once it is written, the others stay', () => {
    keepRunInHand(run('a'));
    keepRunInHand(run('b'));
    forgetRunInHand('a');
    expect(runsInHand()).toEqual([run('b')]);
  });

  it('writes nothing when an unknown run is forgotten', () => {
    const setItem = vi.spyOn(localStorage, 'setItem');
    forgetRunInHand('never-kept');
    expect(setItem).not.toHaveBeenCalled();
  });

  it('never piles up', () => {
    for (let i = 0; i < RUNS_IN_HAND_KEPT + 3; i++) keepRunInHand(run(`run-${i}`));
    const ids = runsInHand().map(({ delta }) => delta.batchId);
    expect(ids).toHaveLength(RUNS_IN_HAND_KEPT);
    expect(ids.at(-1)).toBe(`run-${RUNS_IN_HAND_KEPT + 2}`);
  });

  it.each(['{"a":', 'null', '7', '"text"', '{"a":null,"b":{"delta":{}}}'])(
    'starts over from a damaged value: %s',
    (raw) => {
      stored.set(RUNS_IN_HAND_STORAGE_KEY, raw);
      expect(runsInHand()).toEqual([]);
      keepRunInHand(run('a'));
      expect(runsInHand()).toEqual([run('a')]);
    },
  );

  it('never stops the game when the storage refuses', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
    });
    expect(() => keepRunInHand(run('a'))).not.toThrow();
    expect(runsInHand()).toEqual([]);
    expect(() => forgetRunInHand('a')).not.toThrow();
  });
});

describe('a run another page may still be playing', () => {
  it('is left alone while it is played, and free once it is written', async () => {
    const held = stubLocks();
    const job = vi.fn(async () => {});
    keepRunInHand(run('a'));
    keepRunInHand(run('a', 10));
    expect([...held]).toHaveLength(1);
    await unlessPlayed('a', job);
    expect(job).not.toHaveBeenCalled();

    forgetRunInHand('a');
    await unlessPlayed('a', job);
    expect(job).toHaveBeenCalledOnce();
  });

  it('is waited for while the page before is being closed', async () => {
    stubLocks();
    const job = vi.fn(async () => {});
    keepRunInHand(run('a'));
    setTimeout(() => forgetRunInHand('a'), 100);
    await unlessPlayed('a', job);
    expect(job).toHaveBeenCalledOnce();
  });

  it('passes on what goes wrong while it is written', async () => {
    stubLocks();
    const job = () => Promise.reject(new Error('disk full'));
    await expect(unlessPlayed('a', job)).rejects.toThrow('disk full');
  });

  it('is taken for one cut short where the browser has no locks', async () => {
    vi.stubGlobal('navigator', {});
    const job = vi.fn(async () => {});
    keepRunInHand(run('a'));
    await unlessPlayed('a', job);
    expect(job).toHaveBeenCalledOnce();
  });
});
