// M5 second situations of the calendar skills, read off the same month page:
// calendar-weekday asks the weekday of Mai's birthday or of a class trip (a school day:
// Monday–Friday in a month with lessons, never a public holiday); calendar-days-between counts down to Nam's birthday or counts the
// days bean seeds take to sprout (3–10 days). Tier rules match the bare forms.
import type { Rng } from '../learning/seeded-rng';
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, numberChoiceStep, ref } from '../reasoning/reasoning-distractors';
import { daysInMonth, weekdayOf } from './calendar-math';
import { calendarScene, labelChoiceStep, timeSceneItem, weekdayLabel } from './time-distractors';
import { YEARS } from './time-ranges';
import type { TimeItem } from './time-scene-types';

const ALL_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
/** Trip months: no summer holiday (June–August), no new school year rush (September),
 * no Tết holiday (its dates move inside January–February). */
const TRIP_MONTHS = [3, 4, 5, 10, 11, 12] as const;
/** Public holidays inside the trip months (month * 100 + day): 30/4 and 1/5. */
const HOLIDAYS = new Set([430, 501]);

/** A class trip day: Monday–Friday and not a public holiday. */
const isTripDay = (y: number, m: number, d: number): boolean => {
  const w = weekdayOf(y, m, d);
  return w >= 1 && w <= 5 && !HOLIDAYS.has(m * 100 + d);
};

/** Days of the month a tier may ask about: T1 the first week, T3 from the 21st. */
function tierDays(tier: SkillTier, last: number): number[] {
  const lo = tier === 3 ? 21 : 1;
  const hi = tier === 1 ? Math.min(7, last) : last;
  const out: number[] = [];
  for (let d = lo; d <= hi; d++) out.push(d);
  return out;
}

/** calendar-weekday: the weekday of a birthday (any day) or a class trip (school day). */
export function weekdayStoryItem(rng: Rng, tier: SkillTier, kind: 'birthday' | 'trip'): TimeItem {
  const y = pick(rng, YEARS);
  const m = pick(rng, kind === 'trip' ? TRIP_MONTHS : ALL_MONTHS);
  const days = tierDays(tier, daysInMonth(y, m));
  const usable = kind === 'trip' ? days.filter((d) => isTripDay(y, m, d)) : days;
  const d = pick(rng, usable);
  const w = weekdayOf(y, m, d);
  const step = labelChoiceStep(
    rng,
    ref(kind === 'trip' ? 'askWeekdayTrip' : 'askWeekdayBirthday', { d }),
    weekdayLabel(w),
    [1, -1, 2].map((delta) => ({
      value: weekdayLabel((((w + delta) % 7) + 7) % 7),
      misconception: 'wrong-weekday' as const,
    })),
  );
  const story = kind === 'trip' ? 'weekdayTripStory' : 'weekdayBirthdayStory';
  return timeSceneItem(
    'calendar-weekday',
    tier,
    ref(story, { d, m, y }),
    [step],
    calendarScene(y, m),
  );
}

/** calendar-days-between: a birthday countdown (tier gap rule) or bean seeds (3–10 days). */
export function betweenStoryItem(rng: Rng, tier: SkillTier, kind: 'birthday' | 'sprout'): TimeItem {
  const y = pick(rng, YEARS);
  const m = pick(rng, ALL_MONTHS);
  const last = daysInMonth(y, m);
  let d1: number;
  let diff: number;
  if (kind === 'sprout') {
    diff = 3 + Math.floor(rng() * (tier === 1 ? 5 : 8));
    d1 = 1 + Math.floor(rng() * (last - diff));
  } else {
    d1 = 1 + Math.floor(rng() * (last - 1));
    const maxDiff = tier === 1 ? Math.min(7, last - d1) : last - d1;
    diff = 1 + Math.floor(rng() * maxDiff);
  }
  const d2 = d1 + diff;
  const candidates: Candidate<number>[] = [
    { value: diff + 1, misconception: 'inclusive-count' as const },
  ];
  const ask = kind === 'sprout' ? 'askBetweenSprout' : 'askBetweenBirthday';
  const step = numberChoiceStep(rng, ref(ask, { d1, d2 }), diff, candidates);
  const story = kind === 'sprout' ? 'betweenSproutStory' : 'betweenBirthdayStory';
  return timeSceneItem(
    'calendar-days-between',
    tier,
    ref(story, { d1, d2, m, y }),
    [step],
    calendarScene(y, m),
  );
}
