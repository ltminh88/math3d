import type { SessionDelta } from '../learning/learning-types';
import { assertActiveProfile } from './active-profile-guard';
import { appendOutbox, applyDelta, type WriteTx } from './progress-repository';
import { metaRewardWeekKey } from './save-schema';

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

/** Debit + week record + outbox record inside the caller's transaction, or a refusal that
 * writes nothing. The week record and the debit land together, so a crash between them
 * cannot pay twice or reset the limit. */
export async function rewardPurchaseInTransaction(
  tx: WriteTx,
  delta: SessionDelta,
  price: number,
  weekStart: number,
  now: number,
  sessionNo: number,
): Promise<RewardPurchaseResult> {
  await assertActiveProfile(tx, delta.profileId);
  const bought = await tx.objectStore('meta').get(metaRewardWeekKey(delta.profileId));
  if (typeof bought?.value === 'number' && bought.value === weekStart)
    return { ok: false, reason: 'already-this-week' };
  const wallet = await tx.objectStore('wallet').get(delta.profileId);
  if ((wallet?.eCoins ?? 0) < price) return { ok: false, reason: 'insufficient-ecoins' };
  await applyDelta(tx, delta, { now, sessionNo });
  await appendOutbox(tx, delta, now);
  await tx.objectStore('meta').put({ key: metaRewardWeekKey(delta.profileId), value: weekStart });
  return { ok: true };
}
