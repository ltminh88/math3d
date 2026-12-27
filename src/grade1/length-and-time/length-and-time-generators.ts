// The generator of every skill of block 6.
import type { Grade1Generator } from '../grade1-item';
import { daysOfTheWeek } from './days-of-the-week';
import { hoursOnTheClock } from './hours-on-the-clock';

export const LENGTH_AND_TIME_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-hours-on-the-clock': hoursOnTheClock,
  'g1-days-of-the-week': daysOfTheWeek,
};
