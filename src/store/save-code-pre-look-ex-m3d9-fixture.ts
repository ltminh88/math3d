// An M3D9 code written by the exporter as it was before the look-ex slot (M3D10)
// existed, and the snapshot it was written from: a child with look-wb stars and a
// stored reward log, but no look-ex progress. Frozen: that snapshot must keep
// encoding to exactly this code, byte for byte.
import type { GameSnapshot } from './progress-repository';
import type { RewardLogEntry } from './reward-log';
import { PRE_REWARD_LOG_SNAPSHOT } from './save-code-pre-reward-log-m3d8-fixture';

export const PRE_LOOK_EX_LOG: RewardLogEntry[] = [
  {
    entryId: 'e-1',
    rewardId: 'reward-gift-20k',
    at: Date.UTC(2026, 11, 1, 9),
    status: 'pending',
  },
];

export const PRE_LOOK_EX_SNAPSHOT: GameSnapshot = {
  ...PRE_REWARD_LOG_SNAPSHOT,
  storedRewardLog: PRE_LOOK_EX_LOG,
  levelProgress: {
    'look-wb': {
      profileId: 'p1',
      levelId: 'look-wb',
      stars: 2,
      bestScore: 300,
      completedAt: Date.UTC(2026, 11, 2, 8),
      progress: 3,
      acceptedAt: Date.UTC(2026, 11, 2, 8),
      stageStars: [2, 3, 1],
    },
  },
};

export const PRE_LOOK_EX_M3D9_CODE = [
  'M3D9-eyJ4IjoxMjAsImMiOjQ1LCJhIjoiYm95IiwiZyI6WzQsMywxXSwicyI6WzEsMF0sIm4iOjEyLCJmIjpbWyIzeDci',
  'LDksNyw0MTAwMCwzLDAsMTc5NjAyOTIwMF1dLCJ0Ijp7Imxvb2std2IiOlsyLDMsMV19LCJkIjpbMjA3ODcsNV0sImVj',
  'Ijo1MDAwLCJsIjp7Imxvb2std2IiOlsyLDMwMCwxNzk2MTk4NDAwLDMsMTc5NjE5ODQwMF19LCJwIjpbImdyYWRlMyIs',
  'Ik1pbmggVlx1MDE2OSJdLCJybCI6W1siZS0xIiwicmV3YXJkLWdpZnQtMjBrIiwxNzk2MTE1NjAwMDAwLDBdXX0-0bbc5667',
].join('');
