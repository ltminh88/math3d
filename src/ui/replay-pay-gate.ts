// Opens one run's replay pay (learning/replay-pay.ts): decides at the start whether the run's
// key was already played today, sets the run's pay flag, and records the play on the run's
// first answer — a run left before any answer is not a play.
import { dayNumber } from '../learning/daily-intervals';
import { playedOn, setRunReplayHalf } from '../learning/replay-pay';
import type { GameStore } from '../store/game-store-api';

export interface ReplayPayGate {
  /** This run pays half: the same key was already played today. */
  readonly half: boolean;
  /** An answer was recorded; the first one marks the key played today. */
  played(): Promise<void>;
  /** The run is over: later rewards pay in full again. */
  end(): void;
}

export function openReplayPayGate(
  store: Pick<GameStore, 'getSnapshot' | 'markPlayedToday'>,
  key: string,
  now: () => number = Date.now,
): ReplayPayGate {
  const day = dayNumber(now());
  const half = playedOn(store.getSnapshot().playedToday, day, key);
  setRunReplayHalf(half);
  let marked = half;
  return {
    half,
    async played() {
      if (marked) return;
      marked = true;
      try {
        await store.markPlayedToday(key, day);
      } catch (err) {
        console.error('Saving the played-today mark failed', err);
      }
    },
    end: () => setRunReplayHalf(false),
  };
}
