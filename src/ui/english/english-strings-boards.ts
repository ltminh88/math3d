// The workbook boards' strings as one spread, so english-strings.ts stays under the line
// limit however many boards arrive. Each board keeps its own file beside this one.
import { CASE_PAIR_STRINGS_EN, CASE_PAIR_STRINGS_VI } from './english-strings-case-pair';
import { TRACE_STRINGS_EN, TRACE_STRINGS_VI } from './english-strings-trace';
import { VALUE_CHECK_STRINGS_EN, VALUE_CHECK_STRINGS_VI } from './english-strings-value-check';

export const BOARD_STRINGS_VI = {
  ...CASE_PAIR_STRINGS_VI,
  ...TRACE_STRINGS_VI,
  ...VALUE_CHECK_STRINGS_VI,
};
export const BOARD_STRINGS_EN = {
  ...CASE_PAIR_STRINGS_EN,
  ...TRACE_STRINGS_EN,
  ...VALUE_CHECK_STRINGS_EN,
};
