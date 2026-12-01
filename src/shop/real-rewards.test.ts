import { describe, expect, it } from 'vitest';
import { REAL_REWARDS, realRewardById } from './real-rewards';
import { realRewardName } from './shop-strings';

describe('real rewards config (S2)', () => {
  it('lists 6 rewards with unique ids, priced 3 000–5 000 E', () => {
    expect(REAL_REWARDS).toHaveLength(6);
    expect(new Set(REAL_REWARDS.map((r) => r.id)).size).toBe(6);
    for (const r of REAL_REWARDS) {
      expect(r.id).toMatch(/^reward-[a-z0-9-]+$/);
      expect(Number.isInteger(r.price)).toBe(true);
      expect(r.price).toBeGreaterThanOrEqual(3000);
      expect(r.price).toBeLessThanOrEqual(5000);
      expect(realRewardName(r.id)).not.toBe(r.id);
    }
    expect(realRewardById('reward-gift-100k')?.price).toBe(5000);
    expect(realRewardById('reward-nope')).toBeUndefined();
  });
});
