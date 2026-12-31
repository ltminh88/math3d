// The remarks that lie in files of their own, one per part of the maths, in one piece for the
// string table (wrong-answer-strings.ts).
import {
  FULL_HOUR_WRONG_ANSWER_EN,
  FULL_HOUR_WRONG_ANSWER_VI,
} from './wrong-answer-full-hour-strings';
import {
  KILOGRAM_WRONG_ANSWER_EN,
  KILOGRAM_WRONG_ANSWER_VI,
} from './wrong-answer-kilogram-strings';
import { SIGN_WRONG_ANSWER_EN, SIGN_WRONG_ANSWER_VI } from './wrong-answer-sign-strings';
import { MEASURE_SLIP_EN, MEASURE_SLIP_VI } from './wrong-answer-slip-strings-measures';
import { NUMBER_SLIP_EN, NUMBER_SLIP_VI } from './wrong-answer-slip-strings-numbers';
import {
  PERIMETER_AREA_SLIP_EN,
  PERIMETER_AREA_SLIP_VI,
} from './wrong-answer-slip-strings-perimeter-area';
import { SHAPE_SLIP_EN, SHAPE_SLIP_VI } from './wrong-answer-slip-strings-shapes';
import { STORY_SLIP_EN, STORY_SLIP_VI } from './wrong-answer-slip-strings-stories';
import { TIME_SLIP_EN, TIME_SLIP_VI } from './wrong-answer-slip-strings-time';
import { UNKNOWN_WRONG_ANSWER_EN, UNKNOWN_WRONG_ANSWER_VI } from './wrong-answer-unknown-strings';

export const WRONG_ANSWER_PARTS_VI = {
  ...UNKNOWN_WRONG_ANSWER_VI,
  ...KILOGRAM_WRONG_ANSWER_VI,
  ...SIGN_WRONG_ANSWER_VI,
  ...FULL_HOUR_WRONG_ANSWER_VI,
  ...NUMBER_SLIP_VI,
  ...TIME_SLIP_VI,
  ...SHAPE_SLIP_VI,
  ...PERIMETER_AREA_SLIP_VI,
  ...MEASURE_SLIP_VI,
  ...STORY_SLIP_VI,
} as const;

export const WRONG_ANSWER_PARTS_EN: Record<keyof typeof WRONG_ANSWER_PARTS_VI, string> = {
  ...UNKNOWN_WRONG_ANSWER_EN,
  ...KILOGRAM_WRONG_ANSWER_EN,
  ...SIGN_WRONG_ANSWER_EN,
  ...FULL_HOUR_WRONG_ANSWER_EN,
  ...NUMBER_SLIP_EN,
  ...TIME_SLIP_EN,
  ...SHAPE_SLIP_EN,
  ...PERIMETER_AREA_SLIP_EN,
  ...MEASURE_SLIP_EN,
  ...STORY_SLIP_EN,
};
