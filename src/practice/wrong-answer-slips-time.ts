// Slips with clocks, the calendar and units of time.
import { each, type Slip, type SlipTable, saying, told } from './wrong-answer-slip-types';

function monthLength(slip: Slip) {
  const short = (days: number) => days < 30;
  if (told(slip, 'm') !== 2) return short(slip.wrong) ? 'slipOnlyFebruary' : 'slipMonthOnKnuckles';
  return short(slip.wrong) ? 'slipLeapYear' : 'slipFebruaryIsShort';
}

/** The two units stand at the end of the story's key: hours of a day, minutes of an hour … */
const HOW_MANY = {
  dh: 'slipHoursInDay',
  hm: 'slipMinutesInHour',
  wd: 'slipDaysInWeek',
  ym: 'slipMonthsInYear',
} as const;

const unitsOf = ({ story }: Slip) => story.split('_')[1] as keyof typeof HOW_MANY;

const WEEKDAY = ['askWeekday', 'askWeekdayBirthday', 'askWeekdayTrip'];
const DAYS_BETWEEN = ['askBetween', 'askBetweenBirthday', 'askBetweenSprout'];

export const TIME_SLIPS: SlipTable = {
  'wrong-order': each(['askOrder', 'askOrderDay'], 'slipEarliestFirst'),
  'wrong-month-length': { askMonthDays: monthLength },
  'wrong-weekday': each(WEEKDAY, saying('slipWeekdayColumn', 'd')),
  'inclusive-count': each(DAYS_BETWEEN, saying('slipDaysInclusive', 'd1')),
  'swapped-hands': each(['askClock', 'askActivityClock'], 'slipHandsSwapped'),
  'next-hour': { askClock: 'slipHourNotYet' },
  'elapsed-hour': {
    askElapsed: 'slipWholeHourGone',
    askEndTime: 'slipEndPastTwelve',
    askStartTime: 'slipStartPastTwelve',
  },
  'wrong-inverse': { askEndTime: 'slipEndIsLater', askStartTime: 'slipStartIsEarlier' },
  'wrong-unit': { askConvFill: (slip) => HOW_MANY[unitsOf(slip)] ?? null },
  'one-step-only': { askConvFill: 'slipSecondPartToo' },
  'add-instead-of-times': {
    askConvFill: ({ story }) =>
      story.startsWith('convCompound') ? 'slipSameUnitFirst' : 'slipSmallerUnitTimes',
  },
};
