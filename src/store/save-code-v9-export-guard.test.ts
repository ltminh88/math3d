import { describe, expect, it } from 'vitest';
import type { GameSnapshot } from './progress-repository';
import { exportableRewardLog } from './save-code-v9-payload';

const snapshotWith = (rewardId: string, at: number): GameSnapshot =>
  ({ rewardWeekStart: 20400, lastRewardPurchase: { rewardId, at } }) as unknown as GameSnapshot;

describe('exportable reward log', () => {
  it('leaves out a legacy purchase its own decoder would reject', () => {
    expect(exportableRewardLog(snapshotWith('Bad Reward', 1_700_000_000_000))).toEqual([]);
    expect(exportableRewardLog(snapshotWith('reward-mario-1h', 5_000_000_000_000))).toEqual([]);
  });

  it('keeps a well-formed legacy purchase', () => {
    expect(exportableRewardLog(snapshotWith('reward-mario-1h', 1_700_000_000_000))).toHaveLength(1);
  });
});
