import type { SessionDelta } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import { mergeFactStat } from './progress-local-merge';
import type { ApplyContext, WriteTx } from './progress-repository-types';
import { newLevelProgress, sanitizeDaily } from './progress-snapshot';
import { migrateLevelProgress } from './save-migrations';
import {
  type DailyProgress,
  DEFAULT_DAILY,
  metaDailyKey,
  metaSessionCountKey,
} from './save-schema';

export {
  ALL_STORES,
  type ApplyContext,
  type GameSnapshot,
  type StoreName,
  type WriteTx,
} from './progress-repository-types';
export {
  loadSnapshot,
  newLevelProgress,
  sanitizeDaily,
  sanitizeGameMeta,
} from './progress-snapshot';

/** Committed session count read inside the caller's transaction (shared by every tab). */
export async function readSessionCount(tx: WriteTx, profileId: string): Promise<number> {
  const count = await tx.objectStore('meta').get(metaSessionCountKey(profileId));
  return typeof count?.value === 'number' ? count.value : 0;
}

/** The daily streak read inside the caller's transaction: another tab may have counted the day. */
export async function readDaily(tx: WriteTx, profileId: string): Promise<DailyProgress> {
  const daily = await tx.objectStore('meta').get(metaDailyKey(profileId));
  return sanitizeDaily(daily?.value) ?? DEFAULT_DAILY;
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
    // A later stage can be earned before stage 1, so its stars are kept even while
    // `stars` is still 0; the list is empty only when every stage is zero.
    const laterStages = merged.slice(1);
    const stageStars = stars > 0 || laterStages.some((s) => s > 0) ? [stars, ...laterStages] : [];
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
