// Who the two roster slots are. The names are written once, into IndexedDB on the device, when
// a slot's profile is created; they are never sent anywhere. Test builds (vitest, e2e and parity
// run `--mode test`) can set stand-in names on `globalThis.__ROSTER_NICKNAMES__` before the store
// opens, so no test file and no committed parity image ever holds a real name. Production builds
// drop that branch (Vite replaces import.meta.env.MODE at build time).
import type { LearnerKind } from './save-schema';

declare global {
  var __ROSTER_NICKNAMES__: Partial<Record<LearnerKind, string>> | undefined;
}

export interface RosterIdentity {
  nickname: string;
  /** The character a newly created profile starts with (the child can change it later). */
  avatarId: string;
}

const IDENTITIES: Readonly<Record<LearnerKind, RosterIdentity>> = {
  grade3: { nickname: 'Minh Vũ', avatarId: 'boy' },
  grade1: { nickname: 'Linh My', avatarId: 'girl' },
};

/** Picker and listing order: the older child first. */
export const ROSTER_ORDER: readonly LearnerKind[] = ['grade3', 'grade1'];

export function rosterIdentity(learner: LearnerKind): RosterIdentity {
  const standIn =
    import.meta.env.MODE === 'test' ? globalThis.__ROSTER_NICKNAMES__?.[learner] : undefined;
  return standIn ? { ...IDENTITIES[learner], nickname: standIn } : IDENTITIES[learner];
}
