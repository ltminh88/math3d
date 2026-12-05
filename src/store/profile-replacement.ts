import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { newRosterProfile, rebindReplacedSlotInTx } from './profile-roster';
import { newLevelProgress, type WriteTx } from './progress-repository';
import type { RewardLogEntry } from './reward-log';
import { carryRewardLogInTransaction } from './reward-log-transaction';
import { migrateLevelProgress } from './save-migrations';
import {
  type DailyProgress,
  DEFAULT_GAME_META,
  type EquippedCosmetics,
  type GameMeta,
  type LearnerKind,
  type LegacyImportMarker,
  type LevelProgress,
  META_ACTIVE_PROFILE,
  META_LEGACY_IMPORT,
  mergeRewardWeekRecords,
  metaDailyKey,
  metaGameKey,
  metaRewardWeekKey,
  metaSessionCountKey,
  newProfile,
  type Profile,
  parseRewardWeekRecord,
} from './save-schema';

/** Everything a profile's progress consists of; written wholesale by an import or a reset. */
export interface ProgressRecords {
  avatarId: string;
  /** eCoins is optional: codes written before Phase 2 carry no E (S7: old codes import with E = 0). */
  wallet: { coins: number; eCoins?: number; xp: number };
  levels: Record<string, Omit<LevelProgress, 'profileId' | 'levelId'>>;
  facts: Record<FactKey, FactStat>;
  gameMeta: GameMeta;
  /** Shop items owned and worn (save code M3D2); absent = none. `equipped` is the phase-23 model. */
  cosmetics?: { owned: string[]; equipped: EquippedCosmetics };
  /** Committed session counter (keeps `lastSeenSession` spacing meaningful); absent = 0. */
  sessionCount?: number;
  /** Daily-practice progress (M3D4 `d` field); absent = no daily run counted yet. */
  daily?: DailyProgress;
  /** Monday's day number of the week a real reward was bought (M3D7 `rw` field); absent = never. */
  rewardWeekStart?: number;
  /** Real-reward log carried by an M3D9 code; merged with the device log on import. */
  rewardLog?: RewardLogEntry[];
}

/** The character id of a save that never picked one (empty records, codes without `a`). */
const DEFAULT_AVATAR_ID = 'default';

export const emptyProgressRecords = (): ProgressRecords => ({
  avatarId: DEFAULT_AVATAR_ID,
  wallet: { coins: 0, eCoins: 0, xp: 0 },
  levels: {},
  facts: {},
  gameMeta: { ...DEFAULT_GAME_META },
});

export interface ReplaceOptions {
  /**
   * Legacy-save import: skip when the marker exists. Every replacement writes the marker (if
   * absent), so a reset or save-code import is never overwritten by a later legacy-import retry.
   */
  legacyImport?: boolean;
  /**
   * The child a save code says it was exported from (M3D8+ `p`). When it is the other child
   * than the slot being replaced, the slot takes only the code's reward log (Q25); absent
   * (older codes, reset) keeps the merge with the slot's log.
   */
  codeOwner?: LearnerKind;
}

export async function hasLegacyImportMarker(tx: WriteTx): Promise<boolean> {
  return (await tx.objectStore('meta').get(META_LEGACY_IMPORT)) !== undefined;
}

/**
 * Writes `records` as a brand-new profile and makes it the active one, inside the caller's
 * transaction. The previous profile's rows stay untouched (no delete needed, nothing to undo).
 * With the two child profiles, the new id takes the roster slot of `heldProfileId` (the child the
 * replacing tab holds; the grade-3 child for a legacy import) and keeps that child's name and
 * learner; the character comes from `records` unless it is the default, else it is kept.
 * Before the roster exists the new profile is a plain guest.
 */
export async function writeReplacementProfile(
  tx: WriteTx,
  profileId: string,
  records: ProgressRecords,
  now: number,
  options: ReplaceOptions = {},
  heldProfileId?: string,
): Promise<Profile> {
  const slot = await rebindReplacedSlotInTx(
    tx,
    profileId,
    options.legacyImport === true,
    heldProfileId,
  );
  const equipped: EquippedCosmetics = records.cosmetics?.equipped ?? {
    vlm: {},
    avatar: {},
    decor: [],
  };
  const base = slot ? newRosterProfile(profileId, slot.learner) : newProfile(profileId, 'guest');
  const keptAvatar = slot?.previous?.avatarId ?? base.avatarId;
  const profile: Profile = {
    ...base,
    ...(slot?.previous ? { nickname: slot.previous.nickname } : {}),
    avatarId: !slot || records.avatarId !== DEFAULT_AVATAR_ID ? records.avatarId : keptAvatar,
    settings: { equipped },
  };
  await tx.objectStore('profiles').put(profile);
  await tx.objectStore('wallet').put({
    profileId,
    coins: records.wallet.coins,
    eCoins: records.wallet.eCoins ?? 0,
    xp: records.wallet.xp,
  });
  for (const [levelId, level] of Object.entries(records.levels)) {
    await tx.objectStore('levelProgress').put(
      migrateLevelProgress({
        ...newLevelProgress(profileId, levelId),
        ...level,
        profileId,
        levelId,
      }),
    );
  }
  for (const [key, stat] of Object.entries(records.facts)) {
    await tx.objectStore('factStats').put({ ...stat, profileId, key });
  }
  for (const cosmeticId of records.cosmetics?.owned ?? []) {
    await tx.objectStore('ownedCosmetics').put({ profileId, cosmeticId, acquiredAt: now });
  }
  const meta = tx.objectStore('meta');
  await meta.put({ key: metaGameKey(profileId), value: { ...records.gameMeta } });
  if (records.daily) await meta.put({ key: metaDailyKey(profileId), value: { ...records.daily } });
  // R221.1: the weekly real-reward limit follows the device, not the profile id.
  // An import always creates a new profile id, so the active profile's week record
  // would be orphaned and the limit lost (buy, re-import the pre-buy code, buy again).
  // Keep the later of the stored week and the code's week.
  const active = slot?.previous?.id ?? (await meta.get(META_ACTIVE_PROFILE))?.value;
  const activeId = typeof active === 'string' && active !== profileId ? active : undefined;
  const oldWeek = activeId
    ? parseRewardWeekRecord((await meta.get(metaRewardWeekKey(activeId)))?.value)
    : undefined;
  const mergedWeek = mergeRewardWeekRecords(
    oldWeek,
    records.rewardWeekStart !== undefined ? { week: records.rewardWeekStart } : undefined,
  );
  const otherChild = !!slot && !!options.codeOwner && options.codeOwner !== slot.learner;
  // The limit stays; the other child's purchase detail must not reappear as a legacy gift.
  const keptWeek = otherChild && mergedWeek ? { week: mergedWeek.week } : mergedWeek;
  if (keptWeek) await meta.put({ key: metaRewardWeekKey(profileId), value: keptWeek });
  // The reward log follows the device too (import and reset alike), merged with the code's,
  // except for the other child's code, which brings only its own log.
  if (otherChild)
    await carryRewardLogInTransaction(tx, undefined, profileId, records.rewardLog ?? [], {});
  else
    await carryRewardLogInTransaction(tx, activeId, profileId, records.rewardLog ?? [], {
      oldWeek,
      newWeek: mergedWeek,
    });
  if (records.sessionCount)
    await meta.put({ key: metaSessionCountKey(profileId), value: records.sessionCount });
  await meta.put({ key: META_ACTIVE_PROFILE, value: profileId });
  // Any replacement supersedes the legacy save: a later import retry must never overwrite it.
  if (options.legacyImport || !(await hasLegacyImportMarker(tx))) {
    const marker: LegacyImportMarker = { v: 1, at: now, profileId };
    await meta.put({ key: META_LEGACY_IMPORT, value: marker });
  }
  return profile;
}
