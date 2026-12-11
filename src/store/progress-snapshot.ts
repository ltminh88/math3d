// Reading one child's progress back: stored-record sanitisers, a fresh level
// row, and the whole snapshot load in one readonly transaction.
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { sanitizePlayedToday } from '../learning/replay-pay';
import type { GameDb } from './idb-database';
import { ALL_STORES, type GameSnapshot } from './progress-repository-types';
import { metaRewardLogKey, parseRewardLog, rewardLogView } from './reward-log';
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
