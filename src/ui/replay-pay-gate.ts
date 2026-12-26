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
  let tier = replayTierForPlays(playsOn(store.getSnapshot().playedToday, day, key));
  setRunReplayTier(tier);
  let marked = false;
  return {
    get tier() {
      return tier;
    },
    get half() {
      return tier === 'half';
    },
    async played() {
      if (marked) return;
      marked = true;
      try {
        // The mark is written in a transaction that reads the stored record
        // fresh, so its count includes a play another window recorded after
        // this run opened. If that makes this run a later play than the tier
        // assumed, drop the tier for the rest of the run: only the first
        // answer can still have paid at the old tier.
        const plays = await store.markPlayedToday(key, day);
        const actual = Number.isFinite(plays) ? replayTierForPlays(Math.max(0, plays - 1)) : tier;
        if (actual !== tier) {
          tier = actual;
          setRunReplayTier(tier);
        }
      } catch (err) {
        console.error('Saving the played-today mark failed', err);
      }
    },
    end: () => setRunReplayTier('full'),
  };
}
