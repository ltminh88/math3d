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
  /** This run's pay tier: set when the run opened, may drop after its first answer. */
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
  key: string | undefined,
  now: () => number = Date.now,
): ReplayPayGate {
  // No key, no replay law (an exam run): full pay tier while it runs, nothing
  // marked played, and the shared tier put back to full when it ends.
  if (key === undefined) {
    setRunReplayTier('full');
    return {
      tier: 'full',
      half: false,
      played: () => Promise.resolve(),
      end: () => setRunReplayTier('full'),
    };
  }
  const day = dayNumber(now());
  let tier = replayTierForPlays(playsOn(store.getSnapshot().playedToday, day, key));
  setRunReplayTier(tier);
  let marked = false;
  let ended = false;
  const rank: Record<ReplayPayTier, number> = { full: 0, half: 1, none: 2 };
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
        // After end() the shared tier belongs to whatever runs next; a late
        // result must not touch it. The tier only drops, never rises (a run
        // opened before midnight can read back a new day's empty count).
        if (ended || !Number.isFinite(plays)) return;
        const actual = replayTierForPlays(Math.max(0, plays - 1));
        if (rank[actual] > rank[tier]) {
          tier = actual;
          setRunReplayTier(tier);
        }
      } catch (err) {
        console.error('Saving the played-today mark failed', err);
      }
    },
    end() {
      ended = true;
      setRunReplayTier('full');
    },
  };
}
