import type { GameStore, OpenStoreOptions } from './game-store-api';
import { gameStoreCommits } from './game-store-commits';
import { createGameStoreContext } from './game-store-context';
import { gameStoreProfileWrites } from './game-store-profile-writes';
import { isMemoryGameDb } from './memory-database';

export { ProfileSwitchedError } from './active-profile-guard';
export type { PurchaseResult } from './cosmetic-purchase-transaction';
export type { GameStore, OpenStoreOptions, SessionCommittedEvent } from './game-store-api';
export type { GameSnapshot } from './progress-repository';
export type { AdvanceRewardResult } from './reward-log-transaction';
export type { RewardPurchaseResult } from './reward-purchase-transaction';

export async function openGameStore(options: OpenStoreOptions = {}): Promise<GameStore> {
  const ctx = await createGameStoreContext(options);
  const { db, snapshotListeners, commitListeners } = ctx;

  return {
    persistent: !isMemoryGameDb(db),
    getSnapshot: () => ctx.snapshot,
    subscribe(listener) {
      snapshotListeners.add(listener);
      return () => snapshotListeners.delete(listener);
    },
    on(_event, listener) {
      commitListeners.add(listener);
      return () => commitListeners.delete(listener);
    },
    nextSessionNo: () => ctx.snapshot.sessionCount + 1,

    ...gameStoreCommits(ctx),
    ...gameStoreProfileWrites(ctx),

    close() {
      snapshotListeners.clear();
      commitListeners.clear();
      db.close();
    },
  };
}
