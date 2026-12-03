// Several tabs share one database. With the two child profiles, a tab stays on the child it
// holds: another tab switching children never stops its writes (every row is keyed by profile
// id, so both children's progress stays apart). A write is refused only when the held profile
// was replaced — a reset, save-code import or legacy import gave that child a new id — so a tab
// never writes an orphaned profile. Before the roster exists the held id must be the active one.
import { readRosterInTx, slotOf } from './profile-roster';
import type { WriteTx } from './progress-repository';
import { META_ACTIVE_PROFILE } from './save-schema';

export class ProfileSwitchedError extends Error {
  constructor(readonly activeProfileId: string) {
    super('Another tab replaced the profile this tab holds');
    this.name = 'ProfileSwitchedError';
  }
}

/** Throws ProfileSwitchedError (aborting the caller's transaction) when `profileId` is stale. */
export async function assertActiveProfile(tx: WriteTx, profileId: string): Promise<void> {
  const roster = await readRosterInTx(tx);
  if (roster && slotOf(roster, profileId)) return;
  const active = (await tx.objectStore('meta').get(META_ACTIVE_PROFILE))?.value;
  if (roster || (typeof active === 'string' && active !== profileId))
    throw new ProfileSwitchedError(typeof active === 'string' ? active : '');
}
