import type { FactKey } from '../learning/fact-key';
import type { FactStat, SessionDelta } from '../learning/learning-types';
import type { PlayedToday } from '../learning/replay-pay';
import type { ProfileRoster } from './profile-roster';
import type { RewardLogEntry } from './reward-log';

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

/** Which child a profile belongs to (two-child-profiles plan): grade 3 or grade 1 content. */
export type LearnerKind = 'grade3' | 'grade1';

export interface Profile {
  id: string;
  kind: 'guest' | 'child';
  /** Absent on profiles stored before the two child profiles: read through learnerOf. */
  learner?: LearnerKind;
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
  value:
    | string
    | number
    | GameMeta
    | LegacyImportMarker
    | DailyProgress
    | RewardWeekRecord
    | RewardLogEntry[]
    | ProfileRoster
    | PlayedToday;
}

/** The stored real-reward week record (S3, R221.3): the Monday day number of the week
 * a real reward was bought, plus which reward and when, so parents can see it.
 * Records written before R221 are a bare week number; the parser accepts both. */
export interface RewardWeekRecord {
  week: number;
  rewardId?: string;
  at?: number;
}

/** Reads a stored week record, old (bare number) or new (object); anything else is ignored. */
export function parseRewardWeekRecord(value: unknown): RewardWeekRecord | undefined {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) return { week: value };
  if (typeof value !== 'object' || value === null) return undefined;
  const r = value as Record<string, unknown>;
  if (typeof r.week !== 'number' || !Number.isInteger(r.week) || r.week < 0) return undefined;
  return {
    week: r.week,
    ...(typeof r.rewardId === 'string' && r.rewardId !== '' ? { rewardId: r.rewardId } : {}),
    ...(typeof r.at === 'number' && Number.isInteger(r.at) && r.at >= 0 ? { at: r.at } : {}),
  };
}

/** The later of two week records wins (R221.1: an import must not lose the limit);
 * on a tie the kept record wins, so its reward detail survives. */
export function mergeRewardWeekRecords(
  kept: RewardWeekRecord | undefined,
  incoming: RewardWeekRecord | undefined,
): RewardWeekRecord | undefined {
  if (!kept) return incoming;
  if (!incoming) return kept;
  return incoming.week > kept.week ? incoming : kept;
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
export const META_PROFILE_ROSTER = 'profileRoster';
export const metaSessionCountKey = (profileId: string): string => `sessionCount:${profileId}`;
export const metaGameKey = (profileId: string): string => `game:${profileId}`;
export const metaDailyKey = (profileId: string): string => `daily:${profileId}`;
/** Monday's day number of the week a real reward was bought (S3); absent = never. */
export const metaRewardWeekKey = (profileId: string): string => `reward-week:${profileId}`;
/** Stages/lessons/daily played today (replay half pay); day-local, never in a save code. */
export const metaPlayedTodayKey = (profileId: string): string => `played-today:${profileId}`;

/** Daily-practice progress (phase 01: shape frozen for M3D4; phase 11 owns the semantics). */
export interface DailyProgress {
  /** Day number (see daily-intervals.ts dayNumber) of the last counted daily run. */
  lastDailyDay: number;
  /** Consecutive days with a counted daily run. */
  dailyStreak: number;
}

export const DEFAULT_DAILY: Readonly<DailyProgress> = { lastDailyDay: 0, dailyStreak: 0 };

/** The profile's learner; a profile stored before the field existed is the grade-3 child. */
export const learnerOf = (profile: Pick<Profile, 'learner'>): LearnerKind =>
  profile.learner === 'grade1' ? 'grade1' : 'grade3';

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
