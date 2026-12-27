import { playsOn } from '../learning/replay-pay';
import { assertActiveProfile } from './active-profile-guard';
import type { GameStore } from './game-store-api';
import { type GameStoreContext, notify } from './game-store-context';
import { markPlayedInTransaction } from './played-today-transaction';
import { hasLegacyImportMarker, writeReplacementProfile } from './profile-replacement';
import { readRosterProfiles, switchActiveProfileInTx } from './profile-roster';
import { loadSnapshot, newLevelProgress } from './progress-repository';
import { metaGameKey } from './save-schema';
import { inTransaction } from './store-transaction';

/** The held-profile writes: settings, day-local marks, import/reset and switching child. */
export function gameStoreProfileWrites(
  ctx: GameStoreContext,
): Pick<
  GameStore,
  | 'setEquipped'
  | 'setAvatar'
  | 'updateGameMeta'
  | 'markPlayedToday'
  | 'acceptLevel'
  | 'replaceProgress'
  | 'listProfiles'
  | 'switchProfile'
> {
  const {
    db,
    now,
    newId,
    snapshotListeners,
    refresh,
    serial,
    followActiveProfile,
    write,
    saveHeldProfile,
  } = ctx;
  return {
    setEquipped(equipped) {
      return write(async () => {
        const { profile: current } = ctx.snapshot;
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
      return write(() => saveHeldProfile({ ...ctx.snapshot.profile, avatarId }));
    },

    updateGameMeta(patch) {
      return write(async () => {
        const gameMeta = { ...ctx.snapshot.gameMeta, ...patch };
        const profileId = ctx.snapshot.profile.id;
        await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, profileId);
          await tx.objectStore('meta').put({ key: metaGameKey(profileId), value: gameMeta });
        });
        ctx.snapshot = { ...ctx.snapshot, gameMeta };
        notify(snapshotListeners, ctx.snapshot);
      });
    },

    markPlayedToday(key, day) {
      return write(async () => {
        const profileId = ctx.snapshot.profile.id;
        const playedToday = await inTransaction(db, async (tx) => {
          await assertActiveProfile(tx, profileId);
          return markPlayedInTransaction(tx, profileId, day, key);
        });
        ctx.snapshot = { ...ctx.snapshot, playedToday };
        notify(snapshotListeners, ctx.snapshot);
        return playsOn(playedToday, day, key);
      });
    },

    acceptLevel(levelId) {
      return write(async () => {
        const profileId = ctx.snapshot.profile.id;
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
        const held = ctx.snapshot.profile.id;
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
        ctx.snapshot = await loadSnapshot(db, profile);
        notify(snapshotListeners, ctx.snapshot);
        return 'replaced';
      });
    },

    listProfiles: () => readRosterProfiles(db),

    switchProfile(profileId) {
      return serial(async () => {
        const profile = await inTransaction(db, (tx) => switchActiveProfileInTx(tx, profileId));
        ctx.snapshot = await loadSnapshot(db, profile);
        notify(snapshotListeners, ctx.snapshot);
      });
    },
  };
}
