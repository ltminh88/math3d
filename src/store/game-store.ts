import { DAILY_FINISH_COINS, nextDailyStreak } from '../learning/daily-streak';
import type { SessionDelta } from '../learning/learning-types';
import { assertActiveProfile, ProfileSwitchedError } from './active-profile-guard';
import {
  type PurchaseResult,
  purchaseDelta,
  purchaseInTransaction,
} from './cosmetic-purchase-transaction';
import { validateDelta } from './delta-validation';
import type { GameStore, OpenStoreOptions, SessionCommittedEvent } from './game-store-api';
import { isMemoryGameDb } from './memory-database';
import { newId as randomId } from './new-id';
import { openDbOrMemory } from './open-game-db-with-memory-fallback';
import { markPlayedInTransaction } from './played-today-transaction';
import { hasLegacyImportMarker, writeReplacementProfile } from './profile-replacement';
import { loadOrCreateActiveProfile } from './profile-repository';
import { readRosterProfiles, switchActiveProfileInTx } from './profile-roster';
import {
  appendOutbox,
  applyDelta,
  type GameSnapshot,
  loadSnapshot,
  newLevelProgress,
  readSessionCount,
} from './progress-repository';
import {
  type AdvanceRewardResult,
  advanceRewardEntryInTransaction,
} from './reward-log-transaction';
import {
  type RewardPurchaseResult,
  rewardPurchaseDelta,
  rewardPurchaseInTransaction,
} from './reward-purchase-transaction';
import {
  DEFAULT_DAILY,
  metaDailyKey,
  metaGameKey,
  metaSessionCountKey,
  type Profile,
} from './save-schema';
import { inTransaction } from './store-transaction';

export { ProfileSwitchedError } from './active-profile-guard';
export type { PurchaseResult } from './cosmetic-purchase-transaction';
export type { GameStore, OpenStoreOptions, SessionCommittedEvent } from './game-store-api';
export type { GameSnapshot } from './progress-repository';
export type { AdvanceRewardResult } from './reward-log-transaction';
export type { RewardPurchaseResult } from './reward-purchase-transaction';

function notify<A>(listeners: Set<(a: A) => void>, arg: A): void {
  for (const l of listeners) {
    try {
      l(arg);
    } catch (err) {
      console.error('Game store listener failed', err);
    }
  }
}

export async function openGameStore(options: OpenStoreOptions = {}): Promise<GameStore> {
  const now = options.now ?? Date.now;
  const newId = options.newId ?? randomId;
  const db = await openDbOrMemory(options);
  const profile = await loadOrCreateActiveProfile(db, newId);
  let snapshot = await loadSnapshot(db, profile);
  const snapshotListeners = new Set<(s: GameSnapshot) => void>();
  const commitListeners = new Set<(e: SessionCommittedEvent) => void>();

  const refresh = async (): Promise<void> => {
    snapshot = await loadSnapshot(db, snapshot.profile);
    notify(snapshotListeners, snapshot);
  };
  /** After a durable commit: listeners hear about the outbox item even if the refresh fails. */
  const afterCommit = async (delta: SessionDelta): Promise<void> => {
    try {
      await refresh();
    } finally {
      notify(commitListeners, { delta });
    }
  };
  // Writes are serialized so snapshot refreshes never interleave.
  let queue: Promise<unknown> = Promise.resolve();
  const serial = <T>(job: () => Promise<T>): Promise<T> => {
    const run = queue.then(job, job);
    queue = run.catch(() => undefined);
    return run;
  };
  /** Re-reads the active profile (another tab replaced it, or lost the legacy-import race). */
  const followActiveProfile = async (): Promise<void> => {
    const active = await loadOrCreateActiveProfile(db, newId);
    if (active.id === snapshot.profile.id) return;
    snapshot = await loadSnapshot(db, active);
    notify(snapshotListeners, snapshot);
  };
  /** A serialized write to the held profile; a stale profile is refused and then followed. */
  const write = <T>(job: () => Promise<T>): Promise<T> =>
    serial(async () => {
      try {
        return await job();
      } catch (err) {
        if (err instanceof ProfileSwitchedError) await followActiveProfile();
        throw err;
      }
    });
  const saveHeldProfile = async (profile: Profile): Promise<void> => {
    await inTransaction(db, async (tx) => {
      await assertActiveProfile(tx, profile.id);
      await tx.objectStore('profiles').put(profile);
    });
    snapshot = { ...snapshot, profile };
    notify(snapshotListeners, snapshot);
  };

  return {
    persistent: !isMemoryGameDb(db),
    getSnapshot: () => snapshot,
    subscribe(listener) {
      snapshotListeners.add(listener);
      return () => snapshotListeners.delete(listener);
    },
    on(_event, listener) {
      commitListeners.add(listener);
      return () => commitListeners.delete(listener);
    },
    nextSessionNo: () => snapshot.sessionCount + 1,

    commitSession(delta, local) {
      return write(async () => {
        validateDelta(delta, snapshot.profile.id);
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
        const profileId = snapshot.profile.id;
        const current = snapshot.daily ?? DEFAULT_DAILY;
        const next = nextDailyStreak(current, today);
        // Same day (or a backwards clock): already counted — no write, no second reward.
        if (next.lastDailyDay === current.lastDailyDay) return { daily: current, counted: false };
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
        await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, profileId);
          // The answers commit already counted this run as one session; the finish
          // reward (+10 coins) must not count it a second time. Pass the current
          // count through to applyDelta and do not write metaSessionCountKey.
          const sessionNo = await readSessionCount(tx, profileId);
          await applyDelta(tx, delta, { now: at, sessionNo });
          await appendOutbox(tx, delta, at);
          await tx.objectStore('meta').put({ key: metaDailyKey(profileId), value: next });
        });
        await afterCommit(delta);
        return { daily: next, counted: true };
      });
    },

    purchaseCosmetic(cosmeticId, price) {
      return write(async () => {
        const at = now();
        const delta = purchaseDelta(snapshot.profile.id, cosmeticId, price, at, newId);
        const result = await inTransaction<PurchaseResult>(db, (tx) =>
          purchaseInTransaction(tx, delta, price, at, snapshot.sessionCount),
        );
        if (result.ok) await afterCommit(delta);
        return result;
      });
    },

    purchaseReward(rewardId, price, weekStart) {
      return write(async () => {
        const at = now();
        const delta = rewardPurchaseDelta(snapshot.profile.id, rewardId, price, at, newId);
        const entryId = newId();
        const result = await inTransaction<RewardPurchaseResult>(db, (tx) =>
          rewardPurchaseInTransaction(
            tx,
            delta,
            price,
            weekStart,
            at,
            snapshot.sessionCount,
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
        const profileId = snapshot.profile.id;
        const result = await inTransaction<AdvanceRewardResult>(db, (tx) =>
          advanceRewardEntryInTransaction(tx, profileId, entryId, from, now()),
        );
        // A refused step (another tab moved it) also reloads, so the parent sees the stored status.
        await refresh();
        return result;
      });
    },

    setEquipped(equipped) {
      return write(async () => {
        const { profile: current } = snapshot;
        await saveHeldProfile({
          ...current,
          settings: {
            ...current.settings,
            equipped: {
              vlm: { ...equipped.vlm },
              avatar: { ...equipped.avatar },
              decor: [...equipped.decor],
            },
          },
        });
      });
    },

    setAvatar(avatarId) {
      return write(() => saveHeldProfile({ ...snapshot.profile, avatarId }));
    },

    updateGameMeta(patch) {
      return write(async () => {
        const gameMeta = { ...snapshot.gameMeta, ...patch };
        const profileId = snapshot.profile.id;
        await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, profileId);
          await tx.objectStore('meta').put({ key: metaGameKey(profileId), value: gameMeta });
        });
        snapshot = { ...snapshot, gameMeta };
        notify(snapshotListeners, snapshot);
      });
    },

    markPlayedToday(key, day) {
      return write(async () => {
        const profileId = snapshot.profile.id;
        const playedToday = await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, profileId);
          return markPlayedInTransaction(tx, profileId, day, key);
        });
        snapshot = { ...snapshot, playedToday };
        notify(snapshotListeners, snapshot);
      });
    },

    acceptLevel(levelId) {
      return write(async () => {
        const profileId = snapshot.profile.id;
        await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, profileId);
          const levels = tx.objectStore('levelProgress');
          const prev = {
            ...newLevelProgress(profileId, levelId),
            ...(await levels.get([profileId, levelId])),
          };
          if (prev.acceptedAt === 0) await levels.put({ ...prev, acceptedAt: now() });
        });
        await refresh();
      });
    },

    replaceProgress(records, replaceOptions = {}) {
      return write(async () => {
        const profileId = newId();
        const held = snapshot.profile.id;
        const profile = await inTransaction(db, async (tx) => {
          if (replaceOptions.legacyImport) {
            if (await hasLegacyImportMarker(tx)) return undefined;
          } else {
            // The tab replaces the child it holds, never the child active in another tab.
            await assertActiveProfile(tx, held);
          }
          return writeReplacementProfile(tx, profileId, records, now(), replaceOptions, held);
        });
        if (!profile) {
          // Another tab imported first and switched the active profile: follow it.
          await followActiveProfile();
          return 'already-imported';
        }
        snapshot = await loadSnapshot(db, profile);
        notify(snapshotListeners, snapshot);
        return 'replaced';
      });
    },

    listProfiles: () => readRosterProfiles(db),

    switchProfile(profileId) {
      return serial(async () => {
        const profile = await inTransaction(db, (tx) => switchActiveProfileInTx(tx, profileId));
        snapshot = await loadSnapshot(db, profile);
        notify(snapshotListeners, snapshot);
      });
    },

    close() {
      snapshotListeners.clear();
      commitListeners.clear();
      db.close();
    },
  };
}
