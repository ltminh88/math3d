// Two M3D8 codes written by the exporter as it was before the reward log (M3D9) existed,
// and the snapshots they were written from: one child who never bought a real reward,
// one who bought one the old way (week record with rewardId + at, no log entry).
// Frozen: a snapshot with an empty stored reward log must keep encoding to exactly these.
import { newFactStat } from '../learning/leitner-box';
import type { GameSnapshot } from './progress-repository';
import { newProfile } from './save-schema';

const AT = Date.UTC(2026, 10, 30, 9, 0, 0);

export const PRE_REWARD_LOG_AUDIO = { sound: true, music: false };

export const PRE_REWARD_LOG_SNAPSHOT: GameSnapshot = {
  profile: {
    ...newProfile('p1', 'child'),
    nickname: 'Minh Vũ',
    learner: 'grade3',
    avatarId: 'boy',
  },
  factStats: {
    'mul:3x7': {
      ...newFactStat(),
      attempts: 9,
      correct: 7,
      totalMs: 41000,
      box: 3,
      lastSeenAt: AT,
    },
  },
  levelProgress: {},
  wallet: { xp: 120, coins: 45, eCoins: 5000 },
  ownedCosmetics: [],
  sessionCount: 12,
  gameMeta: { table: 4, combo: 3, started: true },
  daily: { lastDailyDay: 20787, dailyStreak: 5 },
};

export const PRE_REWARD_LOG_BOUGHT_SNAPSHOT: GameSnapshot = {
  ...PRE_REWARD_LOG_SNAPSHOT,
  wallet: { ...PRE_REWARD_LOG_SNAPSHOT.wallet, eCoins: 2000 },
  rewardWeekStart: 20787,
  lastRewardPurchase: { rewardId: 'reward-gift-20k', at: AT },
};

export const PRE_REWARD_LOG_M3D8_CODE = [
  'M3D8-eyJ4IjoxMjAsImMiOjQ1LCJhIjoiYm95IiwiZyI6WzQsMywxXSwicyI6WzEsMF0sIm4iOjEyLCJmIjpbWyIz',
  'eDciLDksNyw0MTAwMCwzLDAsMTc5NjAyOTIwMF1dLCJkIjpbMjA3ODcsNV0sImVjIjo1MDAwLCJwIjpbImdyYWRl',
  'MyIsIk1pbmggVlx1MDE2OSJdfQ-0bc04286',
].join('');

export const PRE_REWARD_LOG_BOUGHT_M3D8_CODE = [
  'M3D8-eyJ4IjoxMjAsImMiOjQ1LCJhIjoiYm95IiwiZyI6WzQsMywxXSwicyI6WzEsMF0sIm4iOjEyLCJmIjpbWyIz',
  'eDciLDksNyw0MTAwMCwzLDAsMTc5NjAyOTIwMF1dLCJkIjpbMjA3ODcsNV0sImVjIjoyMDAwLCJydyI6MjA3ODcs',
  'InAiOlsiZ3JhZGUzIiwiTWluaCBWXHUwMTY5Il19-46cbfe79',
].join('');
