// The guide-book "practice" cell (openQuiz('practice') from the guide dialog
// and the multiplication book) pays coins for the first coin-paying correct
// answer of the local day, per profile; later correct answers that day pay
// praise and XP only. The mark lives in the playedToday record under its own
// key, so leaving and re-entering, switching book table or topic, and either
// entry point all share one counter. No schema change, nothing in the save
// code (playedToday is device-local already).
import { dayNumber } from '../learning/daily-intervals';
import { playedOn, PRACTICE_PLAY_KEY } from '../learning/replay-pay';
import type { GameStore } from '../store/game-store-api';

export type PracticeCoinStore = Pick<GameStore, 'getSnapshot' | 'markPlayedToday'>;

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
  if (store) {
    void store.markPlayedToday(PRACTICE_PLAY_KEY, day).catch((err: unknown) => {
      console.error('Saving the practice-coin mark failed', err);
    });
  }
  void playedOn;
  return reward;
}
