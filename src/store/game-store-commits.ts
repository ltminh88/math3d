import { DAILY_FINISH_COINS, nextDailyStreak } from '../learning/daily-streak';
import type { SessionDelta } from '../learning/learning-types';
import { assertActiveProfile } from './active-profile-guard';
import {
  type PurchaseResult,
  purchaseDelta,
  purchaseInTransaction,
} from './cosmetic-purchase-transaction';
import { validateDelta } from './delta-validation';
import type { DailyRunCommit, GameStore } from './game-store-api';
import type { GameStoreContext } from './game-store-context';
import { appendOutbox, applyDelta, readDaily, readSessionCount } from './progress-repository';
import {
  type AdvanceRewardResult,
  advanceRewardEntryInTransaction,
} from './reward-log-transaction';
import {
  type RewardPurchaseResult,
  rewardPurchaseDelta,
  rewardPurchaseInTransaction,
} from './reward-purchase-transaction';
import { metaDailyKey, metaSessionCountKey } from './save-schema';
import { inTransaction } from './store-transaction';

/** The outbox commits: a session, the daily finish, and the two kinds of purchase. */
export function gameStoreCommits(
  ctx: GameStoreContext,
): Pick<
  GameStore,
  'commitSession' | 'commitDailyRun' | 'purchaseCosmetic' | 'purchaseReward' | 'advanceRewardEntry'
> {
  const { db, now, newId, refresh, afterCommit, write } = ctx;
  return {
    commitSession(delta, local) {
      return write(async () => {
        validateDelta(delta, ctx.snapshot.profile.id);
        if (delta.coins < 0 || (delta.eCoins ?? 0) < 0 || (delta.cosmetics?.length ?? 0) > 0) {
          throw new Error(
            'commitSession cannot spend coins or grant cosmetics; use purchaseCosmetic',
          );
        }
        const at = now();
        await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, delta.profileId);
          // Retry of a delta that already committed (e.g. the refresh failed afterwards): no-op.
          if (await tx.objectStore('outbox').index('byBatchId').get(delta.batchId)) return;
          const sessionNo = (await readSessionCount(tx, delta.profileId)) + 1;
          await applyDelta(tx, delta, { now: at, sessionNo, local });
          await tx
            .objectStore('meta')
            .put({ key: metaSessionCountKey(delta.profileId), value: sessionNo });
          await appendOutbox(tx, delta, at);
        });
        await afterCommit(delta);
      });
    },

    commitDailyRun(today) {
      return write(async () => {
        const at = now();
        const profileId = ctx.snapshot.profile.id;
        const delta: SessionDelta = {
          batchId: newId(),
          profileId,
          clientTs: at,
          v: 1,
          facts: {},
          levels: {},
          xp: 0,
          coins: DAILY_FINISH_COINS,
        };
        validateDelta(delta, profileId);
        const result = await inTransaction<DailyRunCommit>(db, async (tx) => {
          const current = await readDaily(tx, profileId);
          const next = nextDailyStreak(current, today);
          // Same day (or a backwards clock): already counted — no write, no second reward.
          if (next.lastDailyDay === current.lastDailyDay) return { daily: current, counted: false };
          await assertActiveProfile(tx, profileId);
          // The answers commit already counted this run as one session; the finish
          // reward (+10 coins) must not count it a second time. Pass the current
          // count through to applyDelta and do not write metaSessionCountKey.
          const sessionNo = await readSessionCount(tx, profileId);
          await applyDelta(tx, delta, { now: at, sessionNo });
          await appendOutbox(tx, delta, at);
          await tx.objectStore('meta').put({ key: metaDailyKey(profileId), value: next });
          return { daily: next, counted: true };
        });
        if (result.counted) await afterCommit(delta);
        // Counted by another tab: this one shows its day and coins from now on.
        else if (ctx.snapshot.daily?.lastDailyDay !== result.daily.lastDailyDay) await refresh();
        return result;
      });
    },

    purchaseCosmetic(cosmeticId, price) {
      return write(async () => {
        const at = now();
        const delta = purchaseDelta(ctx.snapshot.profile.id, cosmeticId, price, at, newId);
        const result = await inTransaction<PurchaseResult>(db, (tx) =>
          purchaseInTransaction(tx, delta, price, at, ctx.snapshot.sessionCount),
        );
        if (result.ok) await afterCommit(delta);
        return result;
      });
    },

    purchaseReward(rewardId, price, weekStart) {
      return write(async () => {
        const at = now();
        const delta = rewardPurchaseDelta(ctx.snapshot.profile.id, rewardId, price, at, newId);
        const entryId = newId();
        const result = await inTransaction<RewardPurchaseResult>(db, (tx) =>
          rewardPurchaseInTransaction(
            tx,
            delta,
            price,
            weekStart,
            at,
            ctx.snapshot.sessionCount,
            rewardId,
            entryId,
          ),
        );
        if (result.ok) await afterCommit(delta);
        return result;
      });
    },

    advanceRewardEntry(entryId, from) {
      return write(async () => {
        const profileId = ctx.snapshot.profile.id;
        const result = await inTransaction<AdvanceRewardResult>(db, (tx) =>
          advanceRewardEntryInTransaction(tx, profileId, entryId, from, now()),
        );
        // A refused step (another tab moved it) also reloads, so the parent sees the stored status.
        await refresh();
        return result;
      });
    },
  };
}
