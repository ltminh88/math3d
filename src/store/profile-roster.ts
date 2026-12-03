// The two fixed child profiles (two-child-profiles plan): the older child (grade 3) and the
// younger child (grade 1). On a device from before the roster, the active profile — with all its
// progress and its character — becomes the older child's: only its profile record gains the
// child's name and learner, no wallet, fact, level, purchase or meta row is rewritten or deleted.
// The younger child starts empty. Everything runs inside the caller's single readwrite
// transaction, so two tabs booting at once are serialized by IndexedDB and the second finds the
// roster complete.
import type { GameDb } from './idb-database';
import type { WriteTx } from './progress-repository';
import { ROSTER_ORDER, rosterIdentity } from './roster-identities';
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

export function parseRoster(value: unknown): ProfileRoster | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const r = value as Record<string, unknown>;
  const { grade3, grade1 } = r;
  if (r.v !== 1 || typeof grade3 !== 'string' || typeof grade1 !== 'string') return undefined;
  if (grade3 === '' || grade1 === '' || grade3 === grade1) return undefined;
  return { v: 1, grade3, grade1 };
}

/** `profile` as the child of `learner`: name and learner set, everything else kept. */
export const asRosterProfile = (profile: Profile, learner: LearnerKind): Profile => ({
  ...profile,
  kind: 'child',
  learner,
  nickname: rosterIdentity(learner).nickname,
});

/** A brand-new profile for `learner`'s slot, with the slot's starting character. */
export const newRosterProfile = (id: string, learner: LearnerKind): Profile => ({
  ...asRosterProfile(newProfile(id, 'child'), learner),
  avatarId: rosterIdentity(learner).avatarId,
});

export const readRosterInTx = async (tx: WriteTx) =>
  parseRoster((await tx.objectStore('meta').get(META_PROFILE_ROSTER))?.value);

/** The roster slot holding `profileId`, if any. */
export const slotOf = (roster: ProfileRoster, profileId: string): LearnerKind | undefined =>
  ROSTER_ORDER.find((learner) => roster[learner] === profileId);

const readActiveId = async (tx: WriteTx): Promise<string | undefined> => {
  const value = (await tx.objectStore('meta').get(META_ACTIVE_PROFILE))?.value;
  return typeof value === 'string' ? value : undefined;
};

const ID_ATTEMPTS = 5;

/** A new id that is not `taken`: one id for both slots would merge the two children. */
function idOtherThan(taken: string, newId: () => string): string {
  for (let i = 0; i < ID_ATTEMPTS; i++) {
    const id = newId();
    if (id !== taken) return id;
  }
  throw new Error('The id generator gave no distinct id for the second child');
}

/** Writes the slot's profile when it is new to the slot; untouched when already bound. */
async function bindSlot(
  tx: WriteTx,
  learner: LearnerKind,
  id: string,
  found: Profile | undefined,
  stored: ProfileRoster | undefined,
): Promise<void> {
  if (!found) {
    await tx.objectStore('profiles').put(newRosterProfile(id, learner));
    await tx.objectStore('wallet').put({ profileId: id, coins: 0, eCoins: 0, xp: 0 });
  } else if (stored?.[learner] !== id) {
    await tx.objectStore('profiles').put(asRosterProfile(found, learner));
  }
}

/**
 * Makes sure both child profiles exist and one of them is active; writes nothing when they do.
 * Only the first run (no roster yet) adopts the active profile as the grade-3 child. Once the
 * roster exists, an active profile outside it (an older build's reset or import in another tab)
 * is not adopted: the grade-3 child becomes active again and nothing is deleted.
 */
export async function ensureRosterInTx(tx: WriteTx, newId: () => string): Promise<ProfileRoster> {
  const profiles = tx.objectStore('profiles');
  const stored = await readRosterInTx(tx);
  const activeId = await readActiveId(tx);
  const grade3 = stored
    ? await profiles.get(stored.grade3)
    : activeId === undefined
      ? undefined
      : await profiles.get(activeId);
  let grade1 = stored ? await profiles.get(stored.grade1) : undefined;
  if (grade1 && grade1.id === grade3?.id) grade1 = undefined;
  const grade3Id = grade3?.id ?? newId();
  const roster: ProfileRoster = {
    v: 1,
    grade3: grade3Id,
    grade1: grade1?.id ?? idOtherThan(grade3Id, newId),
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
  const roster = await readRosterInTx(tx);
  const profile =
    roster && slotOf(roster, profileId)
      ? await tx.objectStore('profiles').get(profileId)
      : undefined;
  if (!profile) throw new Error('Not one of the two child profiles');
  await tx.objectStore('meta').put({ key: META_ACTIVE_PROFILE, value: profileId });
  return profile;
}

/**
 * A replacement (reset, save-code or legacy import) gives a child a new profile id: moves that
 * child's roster slot to `newProfileId` and returns the slot and its previous profile. The child
 * is the one the replacing tab holds (`heldProfileId`); a legacy v1 save always belongs to the
 * grade-3 child. Undefined before the roster exists.
 */
export async function rebindReplacedSlotInTx(
  tx: WriteTx,
  newProfileId: string,
  legacyImport: boolean,
  heldProfileId?: string,
): Promise<{ learner: LearnerKind; previous: Profile | undefined } | undefined> {
  const roster = await readRosterInTx(tx);
  if (!roster) return undefined;
  const held = heldProfileId ?? (await readActiveId(tx));
  const learner = (!legacyImport && held !== undefined && slotOf(roster, held)) || 'grade3';
  const previous = await tx.objectStore('profiles').get(roster[learner]);
  await tx
    .objectStore('meta')
    .put({ key: META_PROFILE_ROSTER, value: { ...roster, [learner]: newProfileId } });
  return { learner, previous };
}
