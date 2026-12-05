// Reward-log writes inside the caller's IndexedDB transaction: the entry a purchase adds,
// and one delivery step (pending -> given -> used) re-read and checked inside its own write.
import { assertActiveProfile } from './active-profile-guard';
import type { WriteTx } from './progress-repository';
import {
  advancedEntry,
  appendRewardEntry,
  legacyEntryFromWeek,
  mergeRewardLogs,
  metaRewardLogKey,
  newestRewardEntries,
  parseRewardLog,
  type RewardLogEntry,
  type RewardStatus,
} from './reward-log';
import { metaRewardWeekKey, parseRewardWeekRecord, type RewardWeekRecord } from './save-schema';

export type AdvanceRewardResult =
  | { ok: true }
  | { ok: false; reason: 'stale' | 'not-found' | 'final' };

export async function readRewardLog(tx: WriteTx, profileId: string): Promise<RewardLogEntry[]> {
  return parseRewardLog((await tx.objectStore('meta').get(metaRewardLogKey(profileId)))?.value);
}

const writeRewardLog = (tx: WriteTx, profileId: string, log: RewardLogEntry[]) =>
  tx.objectStore('meta').put({ key: metaRewardLogKey(profileId), value: log });

/** Adds a purchase's pending entry. An old-style purchase still only in the week record
 * (about to be overwritten) is copied in first, so its gift is not lost. */
export async function appendPurchaseToRewardLog(
  tx: WriteTx,
  profileId: string,
  previousWeek: RewardWeekRecord | undefined,
  entry: RewardLogEntry,
): Promise<void> {
  const log = await readRewardLog(tx, profileId);
  const legacy = legacyEntryFromWeek(previousWeek, log);
  const kept = legacy ? appendRewardEntry(log, legacy) : log;
  await writeRewardLog(tx, profileId, appendRewardEntry(kept, entry));
}

/** Writes the device log of `fromId` merged with a code's log under the replacing profile.
 * An old-style purchase lives only in the old week record; when the new week record no
 * longer carries it, it is kept as a real entry so the pending gift is not lost. */
export async function carryRewardLogInTransaction(
  tx: WriteTx,
  fromId: string | undefined,
  toId: string,
  codeLog: readonly RewardLogEntry[],
  weeks: { oldWeek?: RewardWeekRecord; newWeek?: RewardWeekRecord },
): Promise<void> {
  const device = fromId ? await readRewardLog(tx, fromId) : [];
  const legacy =
    weeks.newWeek === weeks.oldWeek ? undefined : legacyEntryFromWeek(weeks.oldWeek, device);
  const merged = mergeRewardLogs(legacy ? appendRewardEntry(device, legacy) : device, codeLog);
  if (merged.length > 0) await writeRewardLog(tx, toId, merged);
}

/** One delivery step for `entryId`, only from the status the parent saw (`from`): another tab
 * that already moved it makes this `stale` and nothing is written. A virtual legacy entry is
 * written into the log by its first step. */
export async function advanceRewardEntryInTransaction(
  tx: WriteTx,
  profileId: string,
  entryId: string,
  from: RewardStatus,
  now: number,
): Promise<AdvanceRewardResult> {
  await assertActiveProfile(tx, profileId);
  const log = await readRewardLog(tx, profileId);
  const week = parseRewardWeekRecord(
    (await tx.objectStore('meta').get(metaRewardWeekKey(profileId)))?.value,
  );
  const legacy = legacyEntryFromWeek(week, log);
  const entry =
    log.find((e) => e.entryId === entryId) ?? (legacy?.entryId === entryId ? legacy : undefined);
  if (!entry) return { ok: false, reason: 'not-found' };
  if (entry.status !== from) return { ok: false, reason: 'stale' };
  const next = advancedEntry(entry, now);
  if (!next) return { ok: false, reason: 'final' };
  const others = log.filter((e) => e.entryId !== entryId);
  await writeRewardLog(tx, profileId, newestRewardEntries([next, ...others]));
  return { ok: true };
}
