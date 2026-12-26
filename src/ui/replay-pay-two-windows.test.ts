import { afterEach, describe, expect, it } from 'vitest';
import { levelPlayKey, runReplayTier, setRunReplayTier } from '../learning/replay-pay';
import { openGameStore } from '../store/game-store';
import { createMemoryGameDb } from '../store/memory-database';
import { openReplayPayGate } from './replay-pay-gate';

const noon = () => new Date(2026, 11, 6, 12).getTime();
afterEach(() => setRunReplayTier('full'));

describe('replay pay in two windows', () => {
  it('a run opened before the other window marked the key drops to half after its first answer', async () => {
    const db = createMemoryGameDb();
    const a = await openGameStore({ db });
    const b = await openGameStore({ db });
    const key = levelPlayKey('field', 1);
    const gateA = openReplayPayGate(a, key, noon);
    const gateB = openReplayPayGate(b, key, noon);
    expect(gateA.tier).toBe('full');
    expect(gateB.tier).toBe('full');
    await gateB.played();
    await gateA.played();
    // The other window's play was already recorded, so this run is the second
    // play today: the rest of it pays half, not full.
    expect(gateA.tier).toBe('half');
    expect(runReplayTier()).toBe('half');
    gateA.end();
    a.close();
    b.close();
  });
});

describe('replay pay tier after the run ends', () => {
  it('a late mark result does not lower the next run\u2019s tier', async () => {
    const db = createMemoryGameDb();
    const a = await openGameStore({ db });
    const b = await openGameStore({ db });
    const key = levelPlayKey('field', 1);
    const gateA = openReplayPayGate(a, key, noon);
    const gateB = openReplayPayGate(b, key, noon);
    await gateB.played();
    gateB.end();
    const late = gateA.played();
    gateA.end();
    const next = openReplayPayGate(a, levelPlayKey('garden', 1), noon);
    expect(runReplayTier()).toBe('full');
    await late;
    expect(runReplayTier()).toBe('full');
    expect(next.tier).toBe('full');
    next.end();
    a.close();
    b.close();
  });

  it('the tier only drops, never rises, when the count comes back lower', async () => {
    const store = {
      getSnapshot: () => ({ playedToday: { day: 0, counts: {} }, profile: { id: 'p1' } }) as never,
      markPlayedToday: async () => 0,
    };
    // Open at half by seeding one play today through a real store instead:
    const db = createMemoryGameDb();
    const real = await openGameStore({ db });
    const key = levelPlayKey('field', 1);
    const first = openReplayPayGate(real, key, noon);
    await first.played();
    first.end();
    const gate = openReplayPayGate(
      { getSnapshot: real.getSnapshot, markPlayedToday: store.markPlayedToday },
      key,
      noon,
    );
    expect(gate.tier).toBe('half');
    await gate.played();
    expect(gate.tier).toBe('half');
    gate.end();
    real.close();
  });
});
