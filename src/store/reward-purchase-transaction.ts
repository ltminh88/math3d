import type { SessionDelta } from '../learning/learning-types';
import { assertActiveProfile } from './active-profile-guard';
import { appendOutbox, applyDelta, type WriteTx } from './progress-repository';
import { clampRewardTime, isValidRewardLogEntry, type RewardLogEntry } from './reward-log';
import { appendPurchaseToRewardLog } from './reward-log-transaction';
import { metaRewardWeekKey, parseRewardWeekRecord } from './save-schema';

export type RewardPurchaseResult =
  | { ok: true }
  | { ok: false; reason: 'insufficient-ecoins' | 'already-this-week' };

/** The outbox delta of a real-reward purchase (validated arguments; the batch id is drawn last).
 * The debit rides `eCoins` (never commitSession: its negative-coins guard is T-only). */
export function rewardPurchaseDelta(
  profileId: string,
  rewardId: string,
  price: number,
  at: number,
  newId: () => string,
): SessionDelta {
  if (rewardId === '') throw new Error('purchaseReward: empty reward id');
  if (!Number.isInteger(price) || price <= 0)
    throw new Error('purchaseReward: price must be a positive integer');
  return {
    batchId: newId(),
    profileId,
    clientTs: at,
    v: 1,
    facts: {},
    levels: {},
    xp: 0,
    coins: 0,
    eCoins: -price,
  };
}

/** Debit + week record + outbox record + pending reward-log entry inside the caller's
 * transaction, or a refusal that writes nothing. The week record and the debit land
 * together, so a crash between them cannot pay twice or reset the limit. */
export async function rewardPurchaseInTransaction(
  tx: WriteTx,
  delta: SessionDelta,
  price: number,
  weekStart: number,
  now: number,
  sessionNo: number,
  rewardId: string,
  entryId: string,
): Promise<RewardPurchaseResult> {
  // A log entry that would not read back (or not decode from a code) is refused up front;
  // a device clock past the decoder's range stores the latest valid time instead.
  const at = clampRewardTime(now);
  const entry: RewardLogEntry = { entryId, rewardId, at, status: 'pending' };
  if (!isValidRewardLogEntry(entry))
    throw new Error(`purchaseReward: invalid reward log entry ${JSON.stringify(entry)}`);
  await assertActiveProfile(tx, delta.profileId);
  const bought = await tx.objectStore('meta').get(metaRewardWeekKey(delta.profileId));
  const record = parseRewardWeekRecord(bought?.value);
  // R221.2: a stored week at or after this week's Monday blocks a second buy, so turning
  // the clock back cannot reopen the week (same guard shape as commitDailyRun).
  if (record && record.week >= weekStart) return { ok: false, reason: 'already-this-week' };
  const wallet = await tx.objectStore('wallet').get(delta.profileId);
  if ((wallet?.eCoins ?? 0) < price) return { ok: false, reason: 'insufficient-ecoins' };
  await applyDelta(tx, delta, { now, sessionNo });
  await appendOutbox(tx, delta, now);
  await appendPurchaseToRewardLog(tx, delta.profileId, record, entry);
  // R221.3: the record keeps which reward was bought and when, so parents can see it.
  await tx.objectStore('meta').put({
    key: metaRewardWeekKey(delta.profileId),
    value: { week: weekStart, rewardId, at },
  });
  return { ok: true };
}
