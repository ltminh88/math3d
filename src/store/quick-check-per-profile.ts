// The quick check (Phase 5B) belongs to one child: when it was last done and which probes it could
// not fit in are kept per profile id in the device settings (`quickCheckByProfile`). The single
// pair stored before the two profiles (`quickCheckAt`, `quickCheckPending`) is the grade-3
// child's until that child saves a check of their own.
import { learnerOf, type Profile } from './save-schema';
import type { Settings } from './settings-store';

export interface QuickCheckState {
  /** Epoch ms of the child's last finished check; absent = never done. */
  at?: number;
  /** Probe ids the child's last check could not fit in; they come first next time. */
  pending?: readonly string[];
}

type QuickCheckProfile = Pick<Profile, 'id' | 'learner'>;

function sanitizeState(raw: unknown): QuickCheckState | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined;
  const { at, pending } = raw as Record<string, unknown>;
  const validAt = typeof at === 'number' && Number.isFinite(at);
  const validPending = Array.isArray(pending) && pending.every((p) => typeof p === 'string');
  if (!validAt && !validPending) return undefined;
  return {
    ...(validAt ? { at } : {}),
    ...(validPending ? { pending: [...(pending as string[])] } : {}),
  };
}

/** Keeps only well-formed per-child entries (settings-store's sanitize rule). */
export function sanitizeQuickCheckByProfile(
  raw: unknown,
): Record<string, QuickCheckState> | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined;
  const out: Record<string, QuickCheckState> = {};
  for (const [id, value] of Object.entries(raw)) {
    const state = sanitizeState(value);
    if (state) out[id] = state;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function quickCheckStateOf(settings: Settings, profile: QuickCheckProfile): QuickCheckState {
  const own = settings.quickCheckByProfile?.[profile.id];
  if (own) return own;
  if (learnerOf(profile) !== 'grade3') return {};
  return {
    ...(settings.quickCheckAt !== undefined ? { at: settings.quickCheckAt } : {}),
    ...(settings.quickCheckPending ? { pending: settings.quickCheckPending } : {}),
  };
}

/** The settings patch that saves `change` for this child only (unchanged fields kept). */
export function quickCheckPatch(
  settings: Settings,
  profile: QuickCheckProfile,
  change: QuickCheckState,
): Partial<Settings> {
  const next = { ...quickCheckStateOf(settings, profile), ...change };
  // Only this child's entry: the settings store merges per child over the
  // stored record, so carrying the other child's old entry would overwrite
  // a newer mark another window just wrote.
  return { quickCheckByProfile: { [profile.id]: next } };
}
