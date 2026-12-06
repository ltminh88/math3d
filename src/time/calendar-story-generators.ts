// M5 second situations of the calendar skills, read off the same month page:
// calendar-weekday asks the weekday of Mai's birthday or of a class trip (a school day:
// Monday–Friday in a month with lessons, never a public holiday); calendar-days-between counts down to Nam's birthday or counts the
// days bean seeds the class plants on a school day take to sprout (3–10 days). Tier rules match the bare forms.
import type { Rng } from '../learning/seeded-rng';
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, numberChoiceStep, ref } from '../reasoning/reasoning-distractors';
import { daysInMonth, weekdayOf } from './calendar-math';
import { calendarScene, labelChoiceStep, timeSceneItem, weekdayLabel } from './time-distractors';
import { YEARS } from './time-ranges';
import type { TimeItem } from './time-scene-types';

const ALL_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
/** Trip and class-planting months: no summer holiday (June–August), no new school year rush (September),
 * no Tết holiday (its dates move inside January–February). */
const TRIP_MONTHS = [3, 4, 5, 10, 11, 12] as const;
/** Days off inside the school months: 30/4 and 1/5 every year ("m-d"), and Giỗ Tổ Hùng
 * Vương (10/3 lunar) for each year of YEARS ("y-m-d"). */
const YEARLY_HOLIDAYS = new Set(['4-30', '5-1']);
const DATED_HOLIDAYS = new Set(['2024-4-18', '2025-4-7', '2026-4-26', '2027-4-16']);

/** A day the class is at school: Monday–Friday and not a public holiday. */
const isSchoolDay = (y: number, m: number, d: number): boolean => {
  const w = weekdayOf(y, m, d);
  return (
    w >= 1 && w <= 5 && !YEARLY_HOLIDAYS.has(`${m}-${d}`) && !DATED_HOLIDAYS.has(`${y}-${m}-${d}`)
  );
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
  const usable = kind === 'trip' ? days.filter((d) => isSchoolDay(y, m, d)) : days;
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
  // The class plants the beans, so the planting day is a school day.
  const m = pick(rng, kind === 'sprout' ? TRIP_MONTHS : ALL_MONTHS);
  const last = daysInMonth(y, m);
  let d1: number;
  let diff: number;
  if (kind === 'sprout') {
    diff = 3 + Math.floor(rng() * (tier === 1 ? 5 : 8));
    const plantDays: number[] = [];
    for (let d = 1; d + diff <= last; d++) if (isSchoolDay(y, m, d)) plantDays.push(d);
    d1 = pick(rng, plantDays);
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
