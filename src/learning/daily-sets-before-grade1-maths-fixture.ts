// Daily sets drawn by the planner as it was before grade-1 maths could be in one, and the stats
// they were drawn from: each set lists places in DAILY_KEYS. Frozen: without a grade-1 maths
// stat every child must keep getting exactly these.
import { dayNumber } from './daily-intervals';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';

const dayMs = (daysAgo: number): number => new Date(2026, 10, 21 - daysAgo).getTime();
export const DAILY_TODAY = dayNumber(dayMs(0));

/** The place in a list spreads boxes and days, with ties for the seed to break. */
export const statAt = (place: number): FactStat => ({
  ...newFactStat(),
  attempts: 3,
  correct: 2,
  box: ((place * 3) % 5) + 1,
  lastSeenAt: dayMs((place % 3) * 4),
  lastSeenSession: 4,
});

const FOCUS_KEYS: readonly FactKey[] = [
  'sk:add-sub-1000',
  'sk:meas-len-convert',
  'sk:add-sub-column',
  'sk:meas-ruler-read',
];

const ENGLISH_IDS =
  'letters-a-d letters-e-h letters-i-l letters-m-p letters-q-t sounds-a-d sounds-e-h sounds-i-l ' +
  'words-a-d words-e-h words-i-l words-m-p topic-animals topic-colors topic-food topic-toys ' +
  'topic-body topic-family topic-school pattern-this-is pattern-i-like pattern-i-have ' +
  'pattern-i-can listen-sentence initial-sound-match trace-lower trace-upper';

export const DAILY_KEYS: readonly FactKey[] = [
  ...[3, 4, 6, 7, 8, 9].map((n) => `mul:3x${n}`),
  ...[4, 6, 7, 8, 9].map((n) => `mul:4x${n}`),
  ...['12/3', '20/4', '18/6', '21/7'].map((division) => `div:${division}`),
  ...['wp-times-then-add', 'pattern-skip-count', 'geo-midpoint'].map((id) => `sk:${id}`),
  ...ENGLISH_IDS.split(' ').map((id) => `sk:en-${id}`),
  ...['starter-colors', 'u1-words', 'read-answer', 'trace'].map((id) => `sk:en-look-${id}`),
  ...FOCUS_KEYS,
];

const statsOf = (keys: readonly FactKey[]): Record<FactKey, FactStat> =>
  Object.fromEntries(keys.map((key) => [key, statAt(DAILY_KEYS.indexOf(key))]));

/** Stats of a child on a focus day, and of the same child without the focus skills. */
export const FOCUS_DAY_STATS = statsOf(DAILY_KEYS);
export const PLAIN_DAY_STATS = statsOf(DAILY_KEYS.filter((key) => !FOCUS_KEYS.includes(key)));

export const DAILY_SEEDS = [1, 2, 3, 7, 42, 2026, 987654321, 4294967295];

/** The grade-3 child on PLAIN_DAY_STATS, one set per seed. */
export const GRADE3_PLAIN_SETS: readonly (readonly number[])[] = [
  [20, 5, 35, 10, 25, 17, 7, 14, 15, 2, 12, 4, 9, 0, 11],
  [5, 20, 10, 35, 7, 25, 2, 17, 14, 15, 4, 12, 0, 8, 11],
  [5, 20, 17, 35, 10, 25, 7, 14, 15, 2, 12, 4, 9, 0, 11],
  [35, 5, 20, 2, 40, 10, 17, 7, 14, 15, 4, 8, 11, 12, 0],
  [20, 5, 35, 10, 25, 17, 2, 7, 14, 15, 4, 12, 0, 8, 11],
  [20, 5, 35, 10, 25, 2, 7, 17, 14, 15, 4, 12, 11, 8, 0],
  [5, 20, 2, 35, 10, 25, 17, 7, 14, 15, 4, 12, 11, 8, 0],
  [20, 5, 35, 10, 40, 2, 17, 7, 14, 15, 4, 8, 0, 12, 11],
];

/** The grade-3 child on FOCUS_DAY_STATS. */
export const GRADE3_FOCUS_SETS: readonly (readonly number[])[] = [
  [50, 49, 52, 51, 50, 49, 52, 51, 35, 5, 20, 10, 25, 8, 17],
  [50, 49, 52, 51, 50, 49, 52, 51, 20, 5, 35, 10, 40, 8, 2],
  [50, 49, 52, 51, 50, 49, 52, 51, 5, 35, 10, 20, 8, 40, 17],
  [50, 49, 52, 51, 50, 49, 52, 51, 35, 5, 20, 10, 40, 17, 2],
  [50, 49, 52, 51, 50, 49, 52, 51, 35, 5, 20, 10, 40, 2, 8],
  [50, 49, 52, 51, 50, 49, 52, 51, 20, 5, 35, 10, 25, 17, 2],
  [50, 49, 52, 51, 50, 49, 52, 51, 5, 35, 10, 20, 8, 40, 17],
  [50, 49, 52, 51, 50, 49, 52, 51, 20, 5, 35, 10, 40, 17, 2],
];

/** The grade-1 child on FOCUS_DAY_STATS: the English island only. */
export const GRADE1_ENGLISH_SETS: readonly (readonly number[])[] = [
  [20, 35, 25, 40, 32, 22, 37, 29, 44, 30, 27, 42, 39, 38, 23],
  [35, 20, 40, 25, 32, 22, 37, 44, 29, 30, 27, 42, 24, 23, 38],
  [20, 35, 40, 25, 32, 22, 37, 44, 29, 30, 42, 27, 24, 38, 23],
  [35, 20, 25, 40, 32, 37, 22, 44, 29, 30, 27, 42, 24, 38, 23],
  [35, 20, 25, 40, 32, 37, 22, 44, 29, 30, 27, 42, 24, 38, 23],
  [35, 20, 25, 40, 32, 37, 22, 44, 29, 30, 27, 42, 24, 38, 23],
  [35, 20, 40, 25, 32, 37, 22, 44, 29, 30, 42, 27, 24, 23, 38],
  [20, 35, 25, 40, 32, 37, 22, 44, 29, 30, 27, 42, 39, 23, 38],
];
