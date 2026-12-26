import type { FactKey } from '../learning/fact-key';
import type { FactLocalState, SessionDelta } from '../learning/learning-types';
import type { PurchaseResult } from './cosmetic-purchase-transaction';
import type { OpenDbOrMemoryOptions } from './open-game-db-with-memory-fallback';
import type { ProgressRecords, ReplaceOptions } from './profile-replacement';
import type { GameSnapshot } from './progress-repository';
import type { RewardStatus } from './reward-log';
import type { AdvanceRewardResult } from './reward-log-transaction';
import type { RewardPurchaseResult } from './reward-purchase-transaction';
import type { DailyProgress, EquippedCosmetics, GameMeta, Profile } from './save-schema';

/** Fired after the outbox gained an item (session finished or cosmetic bought). Phase 09 flushes on it. */
export interface SessionCommittedEvent {
  delta: SessionDelta;
}

/** Result of counting a daily run: the stored streak and whether this run counted. */
export interface DailyRunCommit {
  daily: DailyProgress;
  counted: boolean;
}

export interface GameStore {
  /** false: IndexedDB was unavailable, progress lives in memory only (phase 04 shows a toast). */
  readonly persistent: boolean;
  getSnapshot(): GameSnapshot;
  subscribe(listener: (snapshot: GameSnapshot) => void): () => void;
  on(event: 'session-committed', listener: (e: SessionCommittedEvent) => void): () => void;
  /**
   * Number to stamp on the next session (for the planner and recorder). A hint from the snapshot:
   * the committed counter is re-derived inside the commit transaction, so tabs never collide.
   */
  nextSessionNo(): number;
  /**
   * Atomic: facts + levels + wallet + session counter + one outbox record, or nothing.
   * Idempotent per batchId: a retry of an already committed delta is a no-op success.
   */
  commitSession(delta: SessionDelta, local?: Record<FactKey, FactLocalState>): Promise<void>;
  /**
   * Counts a finished daily run for `today` (local day number). The streak is computed from
   * the stored record inside the write, so a second run the same day cannot extend it or pay
   * the finish reward twice. When counted, the +10 finish coins land in the same transaction
   * as the streak, and the outbox gains the finish delta.
   */
  commitDailyRun(today: number): Promise<DailyRunCommit>;
  /** Atomic debit + ownership + outbox record. Price semantics live in src/shop. */
  purchaseCosmetic(cosmeticId: string, price: number): Promise<PurchaseResult>;
  /**
   * Atomic E debit + week record + outbox record for a real reward (S2/S3). `weekStart` is
   * the Monday day number of the week the reward is bought in; a second buy in the same
   * week is refused without writing anything. Price semantics live in src/shop.
   */
  purchaseReward(rewardId: string, price: number, weekStart: number): Promise<RewardPurchaseResult>;
  /**
   * One delivery step of a real reward (pending -> given -> used) in its own transaction.
   * `from` is the status the parent saw; if another tab already moved the entry the step is
   * refused as `stale` and nothing is written. The weekly limit does not depend on it.
   */
  advanceRewardEntry(entryId: string, from: RewardStatus): Promise<AdvanceRewardResult>;
  /**
   * Stores the whole multi-equip value (phase 23). The caller computes it with the
   * shop reducer; ownership is the shop's concern (default items are never "purchased").
   */
  setEquipped(equipped: EquippedCosmetics): Promise<void>;
  setAvatar(avatarId: string): Promise<void>;
  updateGameMeta(patch: Partial<GameMeta>): Promise<void>;
  /**
   * Records that `key` (a stage, a lesson or the daily set; see learning/replay-pay.ts) was
   * played on local day `day`. Day-local state: a new day starts an empty set, and it never
   * goes into the outbox or a save code.
   */
  /** Marks the key played today; resolves to how many plays of it are now recorded that day. */
  markPlayedToday(key: string, day: number): Promise<number>;
  /** Marks a level's quest as accepted (first call wins). */
  acceptLevel(levelId: string): Promise<void>;
  /**
   * Atomically replaces all progress with `records` under a new active guest profile (import,
   * reset). With `legacyImport` it is a no-op once a legacy import marker exists.
   */
  replaceProgress(
    records: ProgressRecords,
    options?: ReplaceOptions,
  ): Promise<'replaced' | 'already-imported'>;
  /** The two child profiles, the grade-3 child first. */
  listProfiles(): Promise<Profile[]>;
  /**
   * Makes a roster profile the active one and loads its snapshot. Rejects (nothing written)
   * for an id outside the roster.
   */
  switchProfile(profileId: string): Promise<void>;
  close(): void;
}

export interface OpenStoreOptions extends OpenDbOrMemoryOptions {
  now?: () => number;
  newId?: () => string;
}
