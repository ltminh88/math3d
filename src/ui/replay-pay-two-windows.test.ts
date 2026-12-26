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
