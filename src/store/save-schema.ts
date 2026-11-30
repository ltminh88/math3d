import type { FactKey } from '../learning/fact-key';
import type { FactStat, SessionDelta } from '../learning/learning-types';

export type { FactLocalState, FactStat, SessionDelta } from '../learning/learning-types';

export const SCHEMA_VERSION = 2;
export const DB_NAME = 'math3d';

/** A body spot on a character (phase 23: one item per spot, per character). */
export type CharacterAnchor = 'head' | 'neck' | 'back';

/**
 * What a profile wears (phase 23): one item per body spot per character, plus every
 * placed village decoration. Replaces the old slot -> id map (`Record<string, string>`,
 * one item per slot) — see migrateEquippedV1 in shop/equipped-cosmetics.ts.
 */
export interface EquippedCosmetics {
  readonly vlm: Partial<Record<CharacterAnchor, string>>;
  readonly avatar: Partial<Record<CharacterAnchor, string>>;
  readonly decor: readonly string[];
}

export const EMPTY_EQUIPPED: Readonly<EquippedCosmetics> = {
  vlm: {},
  avatar: {},
  decor: [],
};

/** Nothing worn and nothing placed. */
export const isEquippedEmpty = (equipped: EquippedCosmetics): boolean =>
  Object.keys(equipped.vlm).length === 0 &&
  Object.keys(equipped.avatar).length === 0 &&
  equipped.decor.length === 0;

export interface ProfileSettings {
  /** What the profile wears (phase 23 model). */
  equipped: EquippedCosmetics;
}

export interface Profile {
  id: string;
  kind: 'guest' | 'child';
  remoteChildId?: string;
  nickname: string;
  avatarId: string;
  picturePasswordHash?: string;
  unlockFailures: number;
  lockedUntil?: number;
  settings: ProfileSettings;
}

export interface FactStatRecord extends FactStat {
  profileId: string;
  key: FactKey;
}

export interface LevelProgress {
  profileId: string;
  levelId: string;
  stars: number;
  bestScore: number;
  completedAt: number;
  /** Level-specific progress counter, e.g. bridge segments built (0..6). Only grows. */
  progress: number;
  /** When the level's quest was accepted (0 = not yet). */
  acceptedAt: number;
  /** Best stars per stage (index 0 = stage 1); missing entries count as 0. Sparse: a
   * record written before stages existed has none and is migrated on read. */
  stageStars: readonly number[];
}

export interface Wallet {
  profileId: string;
  coins: number;
  /** English coins (S5); rows written before Phase 2 lack it — read sites treat it as 0. */
  eCoins: number;
  xp: number;
}

export interface OwnedCosmetic {
  profileId: string;
  cosmeticId: string;
  acquiredAt: number;
}

/** Per-profile game state that is neither wallet nor level progress (legacy save: table, combo, started). */
export interface GameMeta {
  /** Practice table filter, or 0 for all tables. */
  table: number;
  /** Consecutive correct answers (shown as "Combo N" from 3). */
  combo: number;
  /** The adventure was started once (menu button says "continue"). */
  started: boolean;
}

export const DEFAULT_GAME_META: Readonly<GameMeta> = { table: 0, combo: 0, started: false };

/** Written in the same transaction as an imported legacy save; its presence makes the import idempotent. */
export interface LegacyImportMarker {
  v: 1;
  at: number;
  /** Profile created by the import. */
  profileId: string;
}

export interface MetaRecord {
  key: string;
  value: string | number | GameMeta | LegacyImportMarker | DailyProgress;
}

/** Pending sync item; `payload` is exactly what `sync_batch` receives. */
export interface OutboxItem {
  /** Auto-increment, defines flush order. */
  seq?: number;
  batchId: string;
  profileId: string;
  createdAt: number;
  payload: SessionDelta;
}

export const META_ACTIVE_PROFILE = 'activeProfileId';
export const META_LEGACY_IMPORT = 'legacyImport';
export const metaSessionCountKey = (profileId: string): string => `sessionCount:${profileId}`;
export const metaGameKey = (profileId: string): string => `game:${profileId}`;
export const metaDailyKey = (profileId: string): string => `daily:${profileId}`;
/** Monday's day number of the week a real reward was bought (S3); absent = never. */
export const metaRewardWeekKey = (profileId: string): string => `reward-week:${profileId}`;

/** Daily-practice progress (phase 01: shape frozen for M3D4; phase 11 owns the semantics). */
export interface DailyProgress {
  /** Day number (see daily-intervals.ts dayNumber) of the last counted daily run. */
  lastDailyDay: number;
  /** Consecutive days with a counted daily run. */
  dailyStreak: number;
}

export const DEFAULT_DAILY: Readonly<DailyProgress> = { lastDailyDay: 0, dailyStreak: 0 };

export function newProfile(id: string, kind: Profile['kind'] = 'guest'): Profile {
  return {
    id,
    kind,
    nickname: '',
    avatarId: 'default',
    unlockFailures: 0,
    settings: { equipped: { vlm: {}, avatar: {}, decor: [] } },
  };
}
