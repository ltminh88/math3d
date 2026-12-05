// M3D9 payload (written since the real-reward delivery log): M3D8's fields plus
//   rl [[entryId, rewardId, at, status, givenAt?, usedAt?], ...] — the stored reward log,
// status 0 pending (no stamps), 1 given (givenAt), 2 used (givenAt, usedAt).
// Carries the exportable log: the stored log plus a pending purchase made before the log
// existed (`legacy-{week}`, Q24), so that gift survives a move to another device. With
// neither, export writes the exact M3D8 code, so an app from before M3D9 meets this version
// only when there is a log to carry.
import type { GameSnapshot } from './progress-repository';
import {
  isValidRewardLogEntry,
  MAX_REWARD_LOG,
  type RewardLogEntry,
  type RewardStatus,
  rewardLogView,
} from './reward-log';
import { type Compact, isPlainObject, type SaveCodeAudio } from './save-code-v2-payload';
import { compactV8ToImport, snapshotToCompactV8 } from './save-code-v8-payload';

const STATUS_CODES: readonly RewardStatus[] = ['pending', 'given', 'used'];

const entryToTuple = (e: RewardLogEntry): unknown[] => [
  e.entryId,
  e.rewardId,
  e.at,
  STATUS_CODES.indexOf(e.status),
  ...(e.givenAt !== undefined ? [e.givenAt] : []),
  ...(e.usedAt !== undefined ? [e.usedAt] : []),
];

/** The stored log plus the virtual legacy entry rebuilt from the snapshot's week record. */
export function exportableRewardLog(snapshot: GameSnapshot): RewardLogEntry[] {
  if (snapshot.rewardWeekStart === undefined) return [...(snapshot.storedRewardLog ?? [])];
  const week = { week: snapshot.rewardWeekStart, ...snapshot.lastRewardPurchase };
  return rewardLogView(snapshot.storedRewardLog ?? [], week).filter(isValidRewardLogEntry);
}

export function snapshotToCompactV9(snapshot: GameSnapshot, audio: SaveCodeAudio): Compact {
  const rl = exportableRewardLog(snapshot).map(entryToTuple);
  return { ...snapshotToCompactV8(snapshot, audio), rl };
}

function tupleToEntry(raw: unknown): RewardLogEntry | null {
  if (!Array.isArray(raw)) return null;
  const [entryId, rewardId, at, code, givenAt, usedAt] = raw as unknown[];
  const status = STATUS_CODES[code as number];
  if (!Number.isInteger(code) || !status || raw.length !== 4 + (code as number)) return null;
  const entry = {
    entryId,
    rewardId,
    at,
    status,
    ...(givenAt !== undefined ? { givenAt } : {}),
    ...(usedAt !== undefined ? { usedAt } : {}),
  } as RewardLogEntry;
  return isValidRewardLogEntry(entry) ? entry : null;
}

/** The `rl` field: 1–52 well-formed entries with distinct ids, else null (rejects the code). */
export function decodeRewardLog(raw: unknown): RewardLogEntry[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_REWARD_LOG) return null;
  const entries: RewardLogEntry[] = [];
  for (const tuple of raw) {
    const entry = tupleToEntry(tuple);
    if (!entry) return null;
    entries.push(entry);
  }
  return new Set(entries.map((e) => e.entryId)).size === entries.length ? entries : null;
}

export function compactV9ToImport(raw: unknown): ReturnType<typeof compactV8ToImport> {
  if (!isPlainObject(raw)) return null;
  const { rl, ...fields } = raw;
  const rewardLog = decodeRewardLog(rl);
  const decoded = rewardLog && compactV8ToImport(fields);
  if (!decoded) return null;
  return { ...decoded, data: { ...decoded.data, records: { ...decoded.data.records, rewardLog } } };
}
