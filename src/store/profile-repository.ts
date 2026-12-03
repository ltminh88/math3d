import type { GameDb } from './idb-database';
import { ensureRosterInTx } from './profile-roster';
import { META_ACTIVE_PROFILE, type Profile } from './save-schema';
import { inTransaction } from './store-transaction';

/**
 * Returns the active profile. First makes sure the two child profiles exist (one transaction:
 * a first launch creates both with empty wallets, an older device's progress becomes the
 * older child's), so the active profile always is one of them.
 */
export function loadOrCreateActiveProfile(db: GameDb, newId: () => string): Promise<Profile> {
  return inTransaction(db, async (tx) => {
    await ensureRosterInTx(tx, newId);
    const active = (await tx.objectStore('meta').get(META_ACTIVE_PROFILE))?.value;
    const profile =
      typeof active === 'string' ? await tx.objectStore('profiles').get(active) : undefined;
    if (!profile) throw new Error('Active profile missing after the roster check');
    return profile;
  });
}
