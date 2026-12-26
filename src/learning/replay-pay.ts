// Within one local day, the first play of a stage, a lesson or the daily set
// pays in full, the second pays half its coins, and the third and later runs
// pay no coins at all (praise only). A "play" is a run that recorded at least
// one answer. XP is unchanged (it only drives the player level), and learning
// records (Leitner boxes, stars) are untouched. The replay tier applies after
// the child's reward policy; the half tier floors, never below 1 coin for an
// answer that pays.

/**
 * Keys played on `day` (daily-intervals dayNumber, the local calendar day).
 * A key repeats once per play that day, capped at three: the count is what
 * decides the next run's pay, and nothing past the third run pays anyway.
 * A record written before counting existed holds each key once, which reads
 * back as exactly one play.
 */
export interface PlayedToday {
  readonly day: number;
  readonly keys: readonly string[];
}

export const DAILY_PLAY_KEY = 'daily';
/** The guide-book practice cell: coins for its first coin-paying correct answer of the day only. */
export const PRACTICE_PLAY_KEY = 'practice';
export const levelPlayKey = (levelId: string, stage: number): string => `level:${levelId}:${stage}`;
export const lessonPlayKey = (lessonN: number): string => `lesson:${lessonN}`;

/** Plays of `key` recorded on `day` (0, 1, 2, or 3 for three or more). */
export function playsOn(played: PlayedToday | undefined, day: number, key: string): number {
  if (played?.day !== day) return 0;
  return Math.min(3, played.keys.filter((k) => k === key).length);
}

export function playedOn(played: PlayedToday | undefined, day: number, key: string): boolean {
  return playsOn(played, day, key) > 0;
}

/** The record with one more play of `key` on `day`; an older day's record is dropped first, a later day's is kept. */
export function withPlayed(played: PlayedToday | undefined, day: number, key: string): PlayedToday {
  if (played && played.day > day) return played;
  const keys = played?.day === day ? [...played.keys] : [];
  if (keys.filter((k) => k === key).length < 3) keys.push(key);
  return { day, keys };
}

/** A stored record, or undefined when it is missing or malformed (nothing played). */
export function sanitizePlayedToday(raw: unknown): PlayedToday | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  if (!Number.isInteger(r.day) || (r.day as number) < 0 || !Array.isArray(r.keys)) return undefined;
  const counts = new Map<string, number>();
  const keys = r.keys.filter((k): k is string => {
    if (typeof k !== 'string') return false;
    const count = (counts.get(k) ?? 0) + 1;
    counts.set(k, count);
    return count <= 3;
  });
  return { day: r.day as number, keys };
}

/** Half of `coins`, floored, but at least 1 when the answer pays anything. */
export function replayCoins(coins: number): number {
  return coins > 0 ? Math.max(1, Math.floor(coins / 2)) : 0;
}

/** What a run pays per answer, decided by the plays already recorded today. */
export type ReplayPayTier = 'full' | 'half' | 'none';

export function replayTierForPlays(playsBefore: number): ReplayPayTier {
  if (playsBefore <= 0) return 'full';
  return playsBefore === 1 ? 'half' : 'none';
}

// The pay tier of the one run on screen (a level run or a practice dialog run; they never
// overlap). Every reward of the run goes through questionReward, so its pops, its celebration
// card, its recorder and its wallet all read this one tier. The tier is set when the run
// opens, from the plays recorded before it, and may drop after the first answer when the
// stored mark shows another window played the same key meanwhile (replay-pay-gate.ts).
let runTier: ReplayPayTier = 'full';

export function setRunReplayTier(tier: ReplayPayTier): void {
  runTier = tier;
}

export const runReplayTier = (): ReplayPayTier => runTier;

export function setRunReplayHalf(on: boolean): void {
  runTier = on ? 'half' : 'full';
}

export const runReplayHalf = (): boolean => runTier === 'half';
