import { describe, expect, it } from 'vitest';
import type { SessionDelta } from '../learning/learning-types';
import type { GameStore } from '../store/game-store-api';
import { PendingSessionCommits } from './pending-session-commits';

const delta = (over: Partial<SessionDelta> = {}): SessionDelta => ({
  batchId: 'b1',
  profileId: 'p',
  clientTs: 1000,
  v: 1,
  facts: {},
  levels: {},
  xp: 10,
  coins: 5,
  ...over,
});

describe('PendingSessionCommits', () => {
  it('merges an English bonus into eCoins, never into T (S5)', async () => {
    const seen: SessionDelta[] = [];
    const store = {
      commitSession: async (d: SessionDelta) => {
        seen.push(d);
      },
    } as unknown as GameStore;
    const pending = new PendingSessionCommits();
    pending.push({
      session: { delta: delta({ eCoins: 5 }), local: {} },
      bonus: () => ({ xp: 50, coins: 0, eCoins: 10 }),
    });
    await pending.commitAll(store);
    expect(seen).toHaveLength(1);
    expect(seen[0]?.eCoins).toBe(15);
    expect(seen[0]?.coins).toBe(5);
    expect(seen[0]?.xp).toBe(60);
  });

  it('a math bonus still lands in T only', async () => {
    const seen: SessionDelta[] = [];
    const store = {
      commitSession: async (d: SessionDelta) => {
        seen.push(d);
      },
    } as unknown as GameStore;
    const pending = new PendingSessionCommits();
    pending.push({
      session: { delta: delta(), local: {} },
      bonus: () => ({ xp: 50, coins: 10 }),
    });
    await pending.commitAll(store);
    expect(seen[0]?.eCoins).toBeUndefined();
    expect(seen[0]?.coins).toBe(15);
  });
});
