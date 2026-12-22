// Hint rungs 2-3 of the clock, calendar and time-unit questions, picked by what the question asks
// (pure): the rule or where to look, then the next move.
import type { PracticeItem } from '../../practice/practice-scene';
import type { ReasoningStringKey } from './reasoning-round-strings';

export type ReasoningRungs = readonly [look: ReasoningStringKey, plan: ReasoningStringKey];

const DIGITAL_ORDER: ReasoningRungs = ['lookDigitalOrder', 'planDigitalOrder'];
const HOURS_24: ReasoningRungs = ['look24h', 'plan24h'];
const WEEKDAY: ReasoningRungs = ['lookCalendar', 'planFindWeekday'];
const DAYS_BETWEEN: ReasoningRungs = ['lookTwoDates', 'planCountDays'];

/** By the prompt of the child's step. */
const BY_PROMPT: Readonly<Record<string, ReasoningRungs>> = {
  askElapsed: ['lookElapsed', 'planElapsed'],
  askEndTime: ['lookElapsed', 'planEndTime'],
  askStartTime: ['lookElapsedBack', 'planStartTime'],
  askClock24: HOURS_24,
  askClockKem: ['lookKem', 'planKemRead'],
  askSetClockKem: ['lookKem', 'planKemSet'],
  askSetClock: ['lookClock', 'planSetClock'],
  askSetClockHour: ['lookClock', 'planSetClock'],
  askOrder: DIGITAL_ORDER,
  askOrderDay: DIGITAL_ORDER,
  askMonthDays: ['lookMonthLength', 'planMonthLength'],
  askWeekday: WEEKDAY,
  askWeekdayBirthday: WEEKDAY,
  askWeekdayTrip: WEEKDAY,
  askBetween: DAYS_BETWEEN,
  askBetweenBirthday: DAYS_BETWEEN,
  askBetweenSprout: DAYS_BETWEEN,
};

/** The same "Đồng hồ chỉ mấy giờ?" wants a 24-hour time once the story names a part of the day. */
const BY_STORY: Readonly<Record<string, ReasoningRungs>> = {
  sangChieuStoryMorning: HOURS_24,
  sangChieuStoryAfternoon: HOURS_24,
  sangChieuStoryEvening: HOURS_24,
  roman24Story: HOURS_24,
};

/** Changing a unit: hours and minutes, days and hours, weeks and days, years and months. */
const CONVERSIONS: Readonly<Record<string, ReasoningRungs>> = {
  convToSmall_hm: ['lookTimeUnit', 'planHoursToMinutes'],
  convToSmall_dh: ['lookTimeUnit', 'planDaysToHours'],
  convToSmall_wd: ['lookWeekYear', 'planWeeksToDays'],
  convToSmall_ym: ['lookWeekYear', 'planYearsToMonths'],
  convCompound_hm: ['lookTimeUnit', 'planHoursAndMinutes'],
  convCompound_dh: ['lookTimeUnit', 'planDaysAndHours'],
  convCompound_wd: ['lookWeekYear', 'planWeeksAndDays'],
  convCompound_ym: ['lookWeekYear', 'planYearsAndMonths'],
  convToBig_hm: ['lookTimeUnit', 'planMinutesToHours'],
  convToBig_dh: ['lookTimeUnit', 'planHoursToDays'],
  convToBig_wd: ['lookWeekYear', 'planDaysToWeeks'],
  convToBig_ym: ['lookWeekYear', 'planMonthsToYears'],
};

/** "1 giờ = … phút": the fact itself is the answer, so the hint shows how to find it. */
const ONE_UNIT: Readonly<Record<string, ReasoningRungs>> = {
  convToSmall_hm: ['lookTimeUnit', 'planOneHour'],
  convToSmall_dh: ['lookTimeUnit', 'planOneDay'],
  convToSmall_wd: ['lookWeekYear', 'planOneWeek'],
  convToSmall_ym: ['lookWeekYear', 'planOneYear'],
};

export function timeFormHint(ask: string, { key, params }: PracticeItem['story']): ReasoningRungs {
  // The knuckles do not give the length of February: its year does.
  if (ask === 'askMonthDays' && params?.m === 2) return ['lookFebruary', 'planLeapYear'];
  const one = params?.a === 1 ? ONE_UNIT[key] : undefined;
  return one ?? CONVERSIONS[key] ?? BY_PROMPT[ask] ?? BY_STORY[key] ?? ['lookClock', 'planClock'];
}
