import type { IDBPTransaction, StoreNames } from 'idb';
import type { FactKey } from '../learning/fact-key';
import type { FactLocalState, FactStat, SessionDelta } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import { type PlayedToday, sanitizePlayedToday } from '../learning/replay-pay';
import type { GameDb } from './idb-database';
import { mergeFactStat } from './progress-local-merge';
import { metaRewardLogKey, parseRewardLog, type RewardLogEntry, rewardLogView } from './reward-log';
import type { NumberStoneDb } from './save-migrations';
import { migrateLevelProgress } from './save-migrations';
import {
  type DailyProgress,
  DEFAULT_GAME_META,
  type GameMeta,
  type LevelProgress,
  metaDailyKey,
  metaGameKey,
  metaPlayedTodayKey,
  metaRewardWeekKey,
  metaSessionCountKey,
  type Profile,
  parseRewardWeekRecord,
} from './save-schema';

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

/** Keeps only correctly typed fields of a stored game meta record. */
export function sanitizeGameMeta(raw: unknown): GameMeta {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const int = (v: unknown, fallback: number): number =>
    Number.isInteger(v) && (v as number) >= 0 ? (v as number) : fallback;
  return {
    table: int(r.table, DEFAULT_GAME_META.table),
    combo: int(r.combo, DEFAULT_GAME_META.combo),
    started: typeof r.started === 'boolean' ? r.started : DEFAULT_GAME_META.started,
  };
}

/** Keeps only correctly typed fields of a stored daily record. */
export function sanitizeDaily(raw: unknown): DailyProgress | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  const day =
    typeof r.lastDailyDay === 'number' && Number.isInteger(r.lastDailyDay) && r.lastDailyDay >= 0
      ? r.lastDailyDay
      : 0;
  const streak =
    typeof r.dailyStreak === 'number' && Number.isInteger(r.dailyStreak) && r.dailyStreak >= 0
      ? r.dailyStreak
      : 0;
  if (day === 0 && streak === 0) return undefined;
  return { lastDailyDay: day, dailyStreak: streak };
}

export function newLevelProgress(profileId: string, levelId: string): LevelProgress {
  return {
    profileId,
    levelId,
    stars: 0,
    bestScore: 0,
    completedAt: 0,
    progress: 0,
    acceptedAt: 0,
    stageStars: [],
  };
}

export async function loadSnapshot(db: GameDb, profile: Profile): Promise<GameSnapshot> {
  const id = profile.id;
  const tx = db.transaction(ALL_STORES, 'readonly');
  const [facts, levels, wallet, owned, count, game, daily, rewardWeek, log, played] =
    await Promise.all([
      tx.objectStore('factStats').index('byProfile').getAll(id),
      tx.objectStore('levelProgress').index('byProfile').getAll(id),
      tx.objectStore('wallet').get(id),
      tx.objectStore('ownedCosmetics').index('byProfile').getAll(id),
      tx.objectStore('meta').get(metaSessionCountKey(id)),
      tx.objectStore('meta').get(metaGameKey(id)),
      tx.objectStore('meta').get(metaDailyKey(id)),
      tx.objectStore('meta').get(metaRewardWeekKey(id)),
      tx.objectStore('meta').get(metaRewardLogKey(id)),
      tx.objectStore('meta').get(metaPlayedTodayKey(id)),
      tx.done,
    ]);
  const factStats: Record<FactKey, FactStat> = {};
  for (const { profileId: _p, key, ...stat } of facts) factStats[key] = stat;
  // R221.3: the week record may be a bare number (old) or { week, rewardId, at } (new).
  const weekRecord = parseRewardWeekRecord(rewardWeek?.value);
  const storedRewardLog = parseRewardLog(log?.value);
  const rewardLog = rewardLogView(storedRewardLog, weekRecord);
  const playedToday = sanitizePlayedToday(played?.value);
  return {
    profile,
    factStats,
    levelProgress: Object.fromEntries(
      levels.map((l) => [
        l.levelId,
        migrateLevelProgress({ ...newLevelProgress(id, l.levelId), ...l }),
      ]),
    ),
    wallet: { coins: wallet?.coins ?? 0, eCoins: wallet?.eCoins ?? 0, xp: wallet?.xp ?? 0 },
    ownedCosmetics: owned.map((o) => o.cosmeticId),
    sessionCount: typeof count?.value === 'number' ? count.value : 0,
    gameMeta: sanitizeGameMeta(game?.value),
    daily: sanitizeDaily(daily?.value),
    ...(weekRecord ? { rewardWeekStart: weekRecord.week } : {}),
    ...(weekRecord?.rewardId && weekRecord.at !== undefined
      ? { lastRewardPurchase: { rewardId: weekRecord.rewardId, at: weekRecord.at } }
      : {}),
    ...(rewardLog.length > 0 ? { rewardLog } : {}),
    ...(storedRewardLog.length > 0 ? { storedRewardLog } : {}),
    ...(playedToday ? { playedToday } : {}),
  };
}

/** Committed session count read inside the caller's transaction (shared by every tab). */
export async function readSessionCount(tx: WriteTx, profileId: string): Promise<number> {
  const count = await tx.objectStore('meta').get(metaSessionCountKey(profileId));
  return typeof count?.value === 'number' ? count.value : 0;
}

export interface ApplyContext {
  now: number;
  sessionNo: number;
  local?: Record<FactKey, FactLocalState>;
}

/**
 * Applies a delta inside the caller's transaction: counters add, box follows the newest `seenAt`,
 * level stars/score keep the best, wallet adds (and never goes negative).
 *
 * Invariant: `stageStars[0] === stars`. `stars` is the single source of truth for stage 1
 * (normal play never sends `stageStars`); `stageStars[0]` is a derived copy, forced to the
 * merged stars on every write, so an exported code always round-trips.
 */
export async function applyDelta(
  tx: WriteTx,
  delta: SessionDelta,
  ctx: ApplyContext,
): Promise<void> {
  const profileId = delta.profileId;
  const facts = tx.objectStore('factStats');
  for (const [key, f] of Object.entries(delta.facts)) {
    const prev = (await facts.get([profileId, key])) ?? { ...newFactStat(), profileId, key };
    await facts.put(mergeFactStat(prev, f, ctx.local?.[key], ctx.sessionNo));
  }

  const levels = tx.objectStore('levelProgress');
  for (const [levelId, l] of Object.entries(delta.levels)) {
    const prev = migrateLevelProgress({
      ...newLevelProgress(profileId, levelId),
      ...(await levels.get([profileId, levelId])),
    });
    const nextStars = l.stageStars ?? [];
    const merged = Array.from(
      { length: Math.max(prev.stageStars.length, nextStars.length) },
      (_, i) => Math.max(prev.stageStars[i] ?? 0, nextStars[i] ?? 0),
    );
    const stars = Math.max(prev.stars, l.stars);
    const stageStars = stars > 0 ? [stars, ...merged.slice(1)] : [];
    await levels.put({
      ...prev,
      stars,
      bestScore: Math.max(prev.bestScore, l.bestScore),
      completedAt: l.stars >= 1 ? prev.completedAt || ctx.now : prev.completedAt,
      progress: Math.max(prev.progress, l.progress ?? 0),
      stageStars,
    });
  }

  const wallet = (await tx.objectStore('wallet').get(profileId)) ?? {
    profileId,
    coins: 0,
    eCoins: 0,
    xp: 0,
  };
  const coins = wallet.coins + delta.coins;
  if (coins < 0) throw new Error('Wallet cannot go negative');
  const eCoins = (wallet.eCoins ?? 0) + (delta.eCoins ?? 0);
  if (eCoins < 0) throw new Error('Wallet cannot go negative');
  await tx.objectStore('wallet').put({ profileId, coins, eCoins, xp: wallet.xp + delta.xp });

  for (const cosmeticId of delta.cosmetics ?? []) {
    await tx.objectStore('ownedCosmetics').put({ profileId, cosmeticId, acquiredAt: ctx.now });
  }
}

/** Appends the outbox record, last in a commit. The unique byBatchId index is a backstop for the store's idempotency check. */
export async function appendOutbox(tx: WriteTx, delta: SessionDelta, now: number): Promise<void> {
  await tx
    .objectStore('outbox')
    .add({ batchId: delta.batchId, profileId: delta.profileId, createdAt: now, payload: delta });
}
