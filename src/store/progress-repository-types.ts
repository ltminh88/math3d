// Store names, the write-transaction type and the snapshot shape shared by
// the progress snapshot loader and the repository write side.
import type { IDBPTransaction, StoreNames } from 'idb';
import type { FactKey } from '../learning/fact-key';
import type { FactLocalState, FactStat } from '../learning/learning-types';
import type { PlayedToday } from '../learning/replay-pay';
import type { RewardLogEntry } from './reward-log';
import type { NumberStoneDb } from './save-migrations';
import type { DailyProgress, GameMeta, LevelProgress, Profile } from './save-schema';

export type StoreName = StoreNames<NumberStoneDb>;
export const ALL_STORES: StoreName[] = [
  'profiles',
  'factStats',
  'levelProgress',
  'wallet',
  'ownedCosmetics',
  'meta',
  'outbox',
];
export type WriteTx = IDBPTransaction<NumberStoneDb, StoreName[], 'readwrite'>;

export interface GameSnapshot {
  profile: Profile;
  factStats: Record<FactKey, FactStat>;
  levelProgress: Record<string, LevelProgress>;
  wallet: { coins: number; eCoins: number; xp: number };
  ownedCosmetics: string[];
  /** Committed sessions so far; the next session is `sessionCount + 1`. */
  sessionCount: number;
  gameMeta: GameMeta;
  /** Daily-practice progress; absent when no daily run was ever counted. */
  daily?: DailyProgress;
  /** Monday's day number of the week a real reward was bought (S3); absent = never. */
  rewardWeekStart?: number;
  /** The last real reward bought (R221.3): which reward and when; absent when the
   * stored week record carries no detail (old codes, imports without rw detail). */
  lastRewardPurchase?: { rewardId: string; at: number };
  /** Real-reward log for the parent, newest first, incl. a virtual old-style purchase;
   * absent = empty (like `daily`, so a child with no rewards has the same snapshot as before). */
  rewardLog?: RewardLogEntry[];
  /** The stored log only (what a save code carries); absent or empty = M3D8. */
  storedRewardLog?: RewardLogEntry[];
  /** Stages, lessons and the daily set played on `day` (replay half pay); absent = none. */
  playedToday?: PlayedToday;
}

export interface ApplyContext {
  now: number;
  sessionNo: number;
  local?: Record<FactKey, FactLocalState>;
}
