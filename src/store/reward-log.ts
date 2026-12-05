// The real-reward log of one child: every purchase with its delivery status
// (pending -> given -> used), stored as meta `reward-log:{profileId}`, newest first,
// at most MAX_REWARD_LOG entries. Pure: no IndexedDB access here.
import type { RewardWeekRecord } from './save-schema';

export type RewardStatus = 'pending' | 'given' | 'used';

export interface RewardLogEntry {
  entryId: string;
  rewardId: string;
  /** Purchase time (epoch ms). */
  at: number;
  status: RewardStatus;
  /** Set when the status reached `given`. */
  givenAt?: number;
  /** Set when the status reached `used`. */
  usedAt?: number;
}

export const MAX_REWARD_LOG = 52;
/** 2100-01-01: any later stamp is corrupt data, not a real time. */
export const MAX_REWARD_TIME = 4102444800000;
/** Same grammar as the shop catalog ids; random UUIDs and `legacy-{week}` fit. */
export const REWARD_LOG_ID_PATTERN = /^[a-z0-9-]{1,40}$/;
export const STATUS_RANK: Readonly<Record<RewardStatus, number>> = {
  pending: 0,
  given: 1,
  used: 2,
};
const STATUSES: readonly RewardStatus[] = ['pending', 'given', 'used'];

export const metaRewardLogKey = (profileId: string): string => `reward-log:${profileId}`;
export const legacyEntryId = (week: number): string => `legacy-${week}`;

export const nextStatus = (status: RewardStatus): RewardStatus | undefined =>
  STATUSES[STATUS_RANK[status] + 1];

/** The entry one step further, stamped `now` (never before the previous stamp, so a clock
 * turned back cannot produce an entry the save-code decoder rejects); undefined once used. */
export function advancedEntry(entry: RewardLogEntry, now: number): RewardLogEntry | undefined {
  const status = nextStatus(entry.status);
  if (status === 'given') return { ...entry, status, givenAt: Math.max(now, entry.at) };
  if (status === 'used')
    return { ...entry, status, usedAt: Math.max(now, entry.givenAt ?? entry.at) };
  return undefined;
}

const isTime = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_REWARD_TIME;
const isId = (v: unknown): v is string => typeof v === 'string' && REWARD_LOG_ID_PATTERN.test(v);

/** A time clamped into the range the save-code decoder accepts. */
export const clampRewardTime = (t: number): number =>
  Math.min(Math.max(Math.trunc(t), 0), MAX_REWARD_TIME);

/** Ids and stamps well-formed, and the stamps match the status in order:
 * pending has none, given has only givenAt, used has givenAt and usedAt. */
export function isValidRewardLogEntry(e: RewardLogEntry): boolean {
  if (!isId(e.entryId) || !isId(e.rewardId) || !isTime(e.at)) return false;
  if (!STATUSES.includes(e.status)) return false;
  const given = e.givenAt;
  const used = e.usedAt;
  if (e.status === 'pending') return given === undefined && used === undefined;
  if (!isTime(given) || given < e.at) return false;
  if (e.status === 'given') return used === undefined;
  return isTime(used) && used >= given;
}

const TRIM_ORDER: readonly RewardStatus[] = ['used', 'given', 'pending'];

/** Newest first (stable for equal times), cut to MAX_REWARD_LOG entries. The cut drops
 * delivered gifts first: `used` oldest first, then `given`; a `pending` gift only goes when
 * more than 52 are undelivered (then the oldest pending; at one purchase a week that cannot
 * happen in practice). */
export function trimRewardLog(log: readonly RewardLogEntry[]): RewardLogEntry[] {
  const sorted = [...log].sort((a, b) => b.at - a.at);
  let excess = sorted.length - MAX_REWARD_LOG;
  if (excess <= 0) return sorted;
  const dropped = new Set<RewardLogEntry>();
  for (const status of TRIM_ORDER) {
    for (let i = sorted.length - 1; i >= 0 && excess > 0; i--) {
      const e = sorted[i] as RewardLogEntry;
      if (e.status !== status) continue;
      dropped.add(e);
      excess--;
    }
  }
  return sorted.filter((e) => !dropped.has(e));
}

export const appendRewardEntry = (
  log: readonly RewardLogEntry[],
  entry: RewardLogEntry,
): RewardLogEntry[] => trimRewardLog([entry, ...log]);

/** A stored log: broken rows and repeated entry ids are dropped, the rest kept in order. */
export function parseRewardLog(raw: unknown): RewardLogEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: RewardLogEntry[] = [];
  for (const row of raw) {
    if (typeof row !== 'object' || row === null) continue;
    const r = row as Record<string, unknown>;
    const entry = {
      entryId: r.entryId,
      rewardId: r.rewardId,
      at: r.at,
      status: r.status,
      ...(r.givenAt !== undefined ? { givenAt: r.givenAt } : {}),
      ...(r.usedAt !== undefined ? { usedAt: r.usedAt } : {}),
    } as RewardLogEntry;
    if (!isValidRewardLogEntry(entry) || seen.has(entry.entryId)) continue;
    seen.add(entry.entryId);
    out.push(entry);
  }
  return trimRewardLog(out);
}

/** A purchase made before the log existed (week record with reward detail and no matching
 * entry) shows as a pending entry `legacy-{week}` until a parent first advances it. */
export function legacyEntryFromWeek(
  week: RewardWeekRecord | undefined,
  log: readonly RewardLogEntry[],
): RewardLogEntry | undefined {
  if (!week?.rewardId || week.at === undefined) return undefined;
  const { rewardId, at } = week;
  const entryId = legacyEntryId(week.week);
  const logged = log.some((e) => e.entryId === entryId || (e.rewardId === rewardId && e.at === at));
  return logged ? undefined : { entryId, rewardId, at, status: 'pending' };
}

/** What the parent sees: the stored log plus the virtual legacy entry, newest first. */
export function rewardLogView(
  stored: readonly RewardLogEntry[],
  week: RewardWeekRecord | undefined,
): RewardLogEntry[] {
  const legacy = legacyEntryFromWeek(week, stored);
  return legacy ? appendRewardEntry(stored, legacy) : [...stored];
}

/** Device log + a code's log: one entry per id, the higher status wins (with its stamps);
 * the device copy wins when the same id names another reward; the newest 52 are kept. */
export function mergeRewardLogs(
  device: readonly RewardLogEntry[],
  code: readonly RewardLogEntry[],
): RewardLogEntry[] {
  const byId = new Map(device.map((e) => [e.entryId, e]));
  for (const incoming of code) {
    const kept = byId.get(incoming.entryId);
    if (!kept) byId.set(incoming.entryId, incoming);
    else if (
      kept.rewardId === incoming.rewardId &&
      STATUS_RANK[incoming.status] > STATUS_RANK[kept.status]
    )
      byId.set(incoming.entryId, incoming);
  }
  return trimRewardLog([...byId.values()]);
}
