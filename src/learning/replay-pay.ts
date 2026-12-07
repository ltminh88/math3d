// Within one local day, the first play of a stage, a lesson or the daily set
// pays in full; every later run of the same key that day pays half its coins. A "play" is a
// run that recorded at least one answer. XP is unchanged (it only drives the player level).
// The halving applies after the child's reward policy, floored, never below 1 coin for an
// answer that pays — so a replay is never a zero tier.

/** Keys played on `day` (daily-intervals dayNumber, the local calendar day). */
export interface PlayedToday {
  readonly day: number;
  readonly keys: readonly string[];
}

export const DAILY_PLAY_KEY = 'daily';
export const levelPlayKey = (levelId: string, stage: number): string => `level:${levelId}:${stage}`;
export const lessonPlayKey = (lessonN: number): string => `lesson:${lessonN}`;

export function playedOn(played: PlayedToday | undefined, day: number, key: string): boolean {
  return played?.day === day && played.keys.includes(key);
}

/** The set with `key` played on `day`; an older day's set is dropped first, a later day's is kept. */
export function withPlayed(played: PlayedToday | undefined, day: number, key: string): PlayedToday {
  if (played && played.day > day) return played;
  const keys = played?.day === day ? played.keys : [];
  return { day, keys: keys.includes(key) ? [...keys] : [...keys, key] };
}

/** A stored record, or undefined when it is missing or malformed (nothing played). */
export function sanitizePlayedToday(raw: unknown): PlayedToday | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  if (!Number.isInteger(r.day) || (r.day as number) < 0 || !Array.isArray(r.keys)) return undefined;
  return {
    day: r.day as number,
    keys: r.keys.filter((k): k is string => typeof k === 'string'),
  };
}

/** Half of `coins`, floored, but at least 1 when the answer pays anything. */
export function replayCoins(coins: number): number {
  return coins > 0 ? Math.max(1, Math.floor(coins / 2)) : 0;
}

// The pay rule of the one run on screen (a level run or a practice dialog run; they never
// overlap). Every reward of the run goes through questionReward, so its pops, its celebration
// card, its recorder and its wallet all read this one flag.
let replayHalf = false;

export function setRunReplayHalf(on: boolean): void {
  replayHalf = on;
}

export const runReplayHalf = (): boolean => replayHalf;
