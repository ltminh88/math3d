// The per-profile "played today" record (replay half pay, learning/replay-pay.ts). It lives in
// its own meta row, is read fresh inside the write so two tabs never drop each other's keys,
// and is device-local: no outbox item, no save-code field.
import { type PlayedToday, sanitizePlayedToday, withPlayed } from '../learning/replay-pay';
import type { WriteTx } from './progress-repository';
import { metaPlayedTodayKey } from './save-schema';

export async function markPlayedInTransaction(
  tx: WriteTx,
  profileId: string,
  day: number,
  key: string,
): Promise<PlayedToday> {
  const meta = tx.objectStore('meta');
  const stored = sanitizePlayedToday((await meta.get(metaPlayedTodayKey(profileId)))?.value);
  const next = withPlayed(stored, day, key);
  await meta.put({ key: metaPlayedTodayKey(profileId), value: next });
  return next;
}
