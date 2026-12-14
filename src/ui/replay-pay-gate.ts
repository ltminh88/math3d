// Opens one run's replay pay (learning/replay-pay.ts): decides at the start how
// many times the run's key was already played today, sets the run's pay tier
// (full, half, or praise only from the third run), and records the play on the
// run's first answer — a run left before any answer is not a play.
import { dayNumber } from '../learning/daily-intervals';
import {
  playsOn,
  type ReplayPayTier,
  replayTierForPlays,
  setRunReplayTier,
} from '../learning/replay-pay';
import type { GameStore } from '../store/game-store-api';

export interface ReplayPayGate {
  /** This run's pay tier, fixed when the run opened. */
  readonly tier: ReplayPayTier;
  /** This run pays half: the same key was already played once today. */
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
  const tier = replayTierForPlays(playsOn(store.getSnapshot().playedToday, day, key));
  setRunReplayTier(tier);
  let marked = false;
  return {
    tier,
    half: tier === 'half',
    async played() {
      if (marked) return;
      marked = true;
      try {
        await store.markPlayedToday(key, day);
      } catch (err) {
        console.error('Saving the played-today mark failed', err);
      }
    },
    end: () => setRunReplayTier('full'),
  };
}
