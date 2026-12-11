import type { SessionDelta } from '../learning/learning-types';
import { assertActiveProfile, ProfileSwitchedError } from './active-profile-guard';
import type { OpenStoreOptions, SessionCommittedEvent } from './game-store-api';
import type { GameDb } from './idb-database';
import { newId as randomId } from './new-id';
import { openDbOrMemory } from './open-game-db-with-memory-fallback';
import { loadOrCreateActiveProfile } from './profile-repository';
import { type GameSnapshot, loadSnapshot } from './progress-repository';
import type { Profile } from './save-schema';
import { inTransaction } from './store-transaction';

/**
 * The live state one open store shares across its method groups: the database, the held
 * snapshot (replaced, never mutated, by every write), the listeners and the serialized
 * write queue. The snapshot lives on this object so every group reads the current one.
 */
export interface GameStoreContext {
  db: GameDb;
  now: () => number;
  newId: () => string;
  snapshot: GameSnapshot;
  snapshotListeners: Set<(s: GameSnapshot) => void>;
  commitListeners: Set<(e: SessionCommittedEvent) => void>;
  refresh: () => Promise<void>;
  afterCommit: (delta: SessionDelta) => Promise<void>;
  serial: <T>(job: () => Promise<T>) => Promise<T>;
  followActiveProfile: () => Promise<void>;
  write: <T>(job: () => Promise<T>) => Promise<T>;
  saveHeldProfile: (profile: Profile) => Promise<void>;
}

export function notify<A>(listeners: Set<(a: A) => void>, arg: A): void {
  for (const l of listeners) {
    try {
      l(arg);
    } catch (err) {
      console.error('Game store listener failed', err);
    }
  }
}

export async function createGameStoreContext(
  options: OpenStoreOptions = {},
): Promise<GameStoreContext> {
  const now = options.now ?? Date.now;
  const newId = options.newId ?? randomId;
  const db = await openDbOrMemory(options);
  const profile = await loadOrCreateActiveProfile(db, newId);
  const ctx = {
    db,
    now,
    newId,
    snapshot: await loadSnapshot(db, profile),
    snapshotListeners: new Set<(s: GameSnapshot) => void>(),
    commitListeners: new Set<(e: SessionCommittedEvent) => void>(),
  };

  const refresh = async (): Promise<void> => {
    ctx.snapshot = await loadSnapshot(db, ctx.snapshot.profile);
    notify(ctx.snapshotListeners, ctx.snapshot);
  };
  /** After a durable commit: listeners hear about the outbox item even if the refresh fails. */
  const afterCommit = async (delta: SessionDelta): Promise<void> => {
    try {
      await refresh();
    } finally {
      notify(ctx.commitListeners, { delta });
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
    if (active.id === ctx.snapshot.profile.id) return;
    ctx.snapshot = await loadSnapshot(db, active);
    notify(ctx.snapshotListeners, ctx.snapshot);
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
    ctx.snapshot = { ...ctx.snapshot, profile };
    notify(ctx.snapshotListeners, ctx.snapshot);
  };

  return Object.assign(ctx, {
    refresh,
    afterCommit,
    serial,
    followActiveProfile,
    write,
    saveHeldProfile,
  });
}
