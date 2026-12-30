// Every skill of grade-1 maths. They stay out of SKILL_CATALOG: stickers, lessons and the daily
// practice of grade 3 are made from that list. `isSkillId` and `skillEntry` know both.
import type { SkillEntry } from '../learning/skill-entry';
import { ADD_SUBTRACT_100_ENTRIES } from './add-subtract-100/add-subtract-100-skill-entries';
import { LENGTH_AND_TIME_ENTRIES } from './length-and-time/length-and-time-skill-entries';
import { NUMBERS_TO_TEN_ENTRIES } from './numbers-to-ten/numbers-to-ten-skill-entries';
import { SHAPES_AND_PLACE_ENTRIES } from './shapes-and-place/shapes-and-place-skill-entries';
import { TO_ONE_HUNDRED_ENTRIES } from './to-one-hundred/to-one-hundred-skill-entries';
import { TWO_SIGNS_AND_GREATEST_ENTRIES } from './two-signs-and-greatest/two-signs-and-greatest-skill-entries';
import { WITHIN_TEN_ENTRIES } from './within-ten/within-ten-skill-entries';

export const GRADE1_ENTRIES: readonly SkillEntry[] = Object.freeze([
  ...NUMBERS_TO_TEN_ENTRIES,
  ...WITHIN_TEN_ENTRIES,
  ...SHAPES_AND_PLACE_ENTRIES,
  ...TO_ONE_HUNDRED_ENTRIES,
  ...ADD_SUBTRACT_100_ENTRIES,
  ...LENGTH_AND_TIME_ENTRIES,
  ...TWO_SIGNS_AND_GREATEST_ENTRIES,
]);
