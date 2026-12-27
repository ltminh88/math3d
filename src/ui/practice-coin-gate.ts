// The guide-book "practice" cell (openQuiz('practice') from the guide dialog
// and the multiplication book) pays coins for the first coin-paying correct
// answer of the local day, per profile; later correct answers that day pay
// praise and XP only. The mark lives in the playedToday record under its own
// key, so leaving and re-entering, switching book table or topic, and either
// entry point all share one counter. No schema change, nothing in the save
// code (playedToday is device-local already).
import { dayNumber } from '../learning/daily-intervals';
import { PRACTICE_PLAY_KEY, playedOn } from '../learning/replay-pay';
import type { GameStore } from '../store/game-store-api';

export type PracticeCoinStore = Pick<GameStore, 'getSnapshot' | 'markPlayedToday'>;

// Paid in this sitting, per profile and day. The stored mark lands
// asynchronously, so without this latch a fast second answer (or a failed
// write) would pay again before the snapshot catches up. The latch is set
// before the write starts and never cleared on failure: the sitting stays
// capped even if persisting fails, and only a reload could pay once more.
// (The replay gate has no latch, so a failing write there keeps paying in
// full.) Chosen over making the child wait for storage before any coin shows.
// Two windows answering at once can therefore each pay this one coin: the
// reward is decided synchronously, before the stored mark can be read back.
// The latch caps every later answer in the window, and the stored mark caps
// every later window, so the leak is at most one extra coin per extra window
// open at the same moment.
const paidThisSitting = new Set<string>();

/**
 * The reward a correct practice answer actually pays. A reward with no coins
 * (two or more wrong picks) never uses up the day's coin. The first
 * coin-paying correct answer pays in full and marks the day; the rest pay
 * 0 coins with XP unchanged.
 */
export function practiceCoinReward(
  store: PracticeCoinStore | undefined,
  reward: { xp: number; coins: number },
  now: () => number = Date.now,
): { xp: number; coins: number } {
  if (reward.coins <= 0) return reward;
  const day = dayNumber(now());
  const snapshot = store?.getSnapshot();
  const latchKey = `${snapshot?.profile.id ?? 'unconnected'}:${day}`;
  if (paidThisSitting.has(latchKey) || playedOn(snapshot?.playedToday, day, PRACTICE_PLAY_KEY)) {
    return { xp: reward.xp, coins: 0 };
  }
  for (const key of paidThisSitting) {
    if (!key.endsWith(`:${day}`)) paidThisSitting.delete(key);
  }
  paidThisSitting.add(latchKey);
  if (store) {
    void store.markPlayedToday(PRACTICE_PLAY_KEY, day).catch((err: unknown) => {
      console.error('Saving the practice-coin mark failed', err);
    });
  }
  return reward;
}
