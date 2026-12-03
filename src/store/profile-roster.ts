// The two fixed child profiles (two-child-profiles plan): the older child (grade 3) and the
// younger child (grade 1). On a device from before the roster, the active profile — with all its
// progress — becomes the older child's: only its profile record gains the child identity, no
// wallet, fact, level, purchase or meta row is rewritten or deleted. The younger child starts
// empty. Everything runs inside the caller's single readwrite transaction, so two tabs booting
// at once are serialized by IndexedDB and the second finds the roster complete.
import type { GameDb } from './idb-database';
import type { WriteTx } from './progress-repository';
import {
  type LearnerKind,
  META_ACTIVE_PROFILE,
  META_PROFILE_ROSTER,
  newProfile,
  type Profile,
} from './save-schema';
import { inTransaction } from './store-transaction';

/** The ids of the two fixed child profiles, stored under META_PROFILE_ROSTER. */
export interface ProfileRoster {
  v: 1;
  grade3: string;
  grade1: string;
}

interface RosterIdentity {
  nickname: string;
  avatarId: string;
}

/** Who each roster slot is. The names stay on the device (IndexedDB) and are never sent. */
export const ROSTER_IDENTITIES: Readonly<Record<LearnerKind, RosterIdentity>> = {
  grade3: { nickname: 'Minh Vũ', avatarId: 'boy' },
  grade1: { nickname: 'Linh My', avatarId: 'girl' },
};

/** Picker and listing order: the older child first. */
export const ROSTER_ORDER: readonly LearnerKind[] = ['grade3', 'grade1'];

export function parseRoster(value: unknown): ProfileRoster | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const r = value as Record<string, unknown>;
  const { grade3, grade1 } = r;
  if (r.v !== 1 || typeof grade3 !== 'string' || typeof grade1 !== 'string') return undefined;
  if (grade3 === '' || grade1 === '' || grade3 === grade1) return undefined;
  return { v: 1, grade3, grade1 };
}

/** `profile` as the child of `learner`: identity set, id, settings and lock state kept. */
export const asRosterProfile = (profile: Profile, learner: LearnerKind): Profile => ({
  ...profile,
  kind: 'child',
  learner,
  ...ROSTER_IDENTITIES[learner],
});

const readRoster = async (tx: WriteTx) =>
  parseRoster((await tx.objectStore('meta').get(META_PROFILE_ROSTER))?.value);

const readActiveId = async (tx: WriteTx): Promise<string | undefined> => {
  const value = (await tx.objectStore('meta').get(META_ACTIVE_PROFILE))?.value;
  return typeof value === 'string' ? value : undefined;
};

/** Writes the slot's profile when it is new to the slot; untouched when already bound. */
async function bindSlot(
  tx: WriteTx,
  learner: LearnerKind,
  id: string,
  found: Profile | undefined,
  stored: ProfileRoster | undefined,
): Promise<void> {
  if (!found) {
    await tx.objectStore('profiles').put(asRosterProfile(newProfile(id, 'child'), learner));
    await tx.objectStore('wallet').put({ profileId: id, coins: 0, eCoins: 0, xp: 0 });
  } else if (stored?.[learner] !== id) {
    await tx.objectStore('profiles').put(asRosterProfile(found, learner));
  }
}

/**
 * Makes sure both child profiles exist and one of them is active; writes nothing when they do.
 * An active profile outside the roster (first run of this version, or a reset/import by an older
 * build in another tab) is the older child's progress and takes the grade-3 slot.
 */
export async function ensureRosterInTx(tx: WriteTx, newId: () => string): Promise<ProfileRoster> {
  const profiles = tx.objectStore('profiles');
  const stored = await readRoster(tx);
  const activeId = await readActiveId(tx);
  const active = activeId === undefined ? undefined : await profiles.get(activeId);
  const activeInRoster = !!active && (active.id === stored?.grade3 || active.id === stored?.grade1);
  const grade3 =
    active && !activeInRoster ? active : stored ? await profiles.get(stored.grade3) : undefined;
  let grade1 = stored ? await profiles.get(stored.grade1) : undefined;
  if (grade1 && grade1.id === grade3?.id) grade1 = undefined;
  const roster: ProfileRoster = {
    v: 1,
    grade3: grade3?.id ?? newId(),
    grade1: grade1?.id ?? newId(),
  };
  await bindSlot(tx, 'grade3', roster.grade3, grade3, stored);
  await bindSlot(tx, 'grade1', roster.grade1, grade1, stored);
  if (!stored || stored.grade3 !== roster.grade3 || stored.grade1 !== roster.grade1)
    await tx.objectStore('meta').put({ key: META_PROFILE_ROSTER, value: roster });
  if (activeId !== roster.grade3 && activeId !== roster.grade1)
    await tx.objectStore('meta').put({ key: META_ACTIVE_PROFILE, value: roster.grade3 });
  return roster;
}

export const ensureTwoProfiles = (db: GameDb, newId: () => string): Promise<ProfileRoster> =>
  inTransaction(db, (tx) => ensureRosterInTx(tx, newId));

/** The roster's profiles in picker order (empty before the roster exists). */
export async function readRosterProfiles(db: GameDb): Promise<Profile[]> {
  const tx = db.transaction(['profiles', 'meta'], 'readonly');
  const roster = parseRoster((await tx.objectStore('meta').get(META_PROFILE_ROSTER))?.value);
  const found = roster
    ? await Promise.all(ROSTER_ORDER.map((l) => tx.objectStore('profiles').get(roster[l])))
    : [];
  await tx.done;
  return found.filter((p): p is Profile => p !== undefined);
}

/** Makes a roster profile active; throws (aborting the transaction) for any other id. */
export async function switchActiveProfileInTx(tx: WriteTx, profileId: string): Promise<Profile> {
  const roster = await readRoster(tx);
  const profile =
    roster && (profileId === roster.grade3 || profileId === roster.grade1)
      ? await tx.objectStore('profiles').get(profileId)
      : undefined;
  if (!profile) throw new Error('Not one of the two child profiles');
  await tx.objectStore('meta').put({ key: META_ACTIVE_PROFILE, value: profileId });
  return profile;
}

/**
 * A replacement (reset, save-code or legacy import) gives the active child a new profile id:
 * moves that slot of the roster to `newProfileId` and returns the slot and its previous profile.
 * A legacy v1 save always belongs to the older child. Undefined before the roster exists.
 */
export async function rebindReplacedSlotInTx(
  tx: WriteTx,
  newProfileId: string,
  legacyImport: boolean,
): Promise<{ learner: LearnerKind; previous: Profile | undefined } | undefined> {
  const roster = await readRoster(tx);
  if (!roster) return undefined;
  const learner = !legacyImport && (await readActiveId(tx)) === roster.grade1 ? 'grade1' : 'grade3';
  const previous = await tx.objectStore('profiles').get(roster[learner]);
  await tx
    .objectStore('meta')
    .put({ key: META_PROFILE_ROSTER, value: { ...roster, [learner]: newProfileId } });
  return { learner, previous };
}
