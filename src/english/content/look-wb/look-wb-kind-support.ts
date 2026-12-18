// Where each LOOK workbook variant can run; guard tests generate every supported case and
// see every other one throw.

/** The last LOOK workbook stage. */
export const LOOK_WB_LAST_STAGE = 21;

/** Sentence match needs stage 2 (enough pictured words). */
export const SENTENCE_MATCH_FIRST_STAGE = 2;

/** Picture-fill units: the sentence is about the picture, so a wrong word makes it false.
 * Left out: U3 (jobs alike), U4/U7/U10 (wrong word may stay true), U8, U9/U12, U11. */
export const PICTURE_FILL_UNITS: readonly number[] = [1, 2, 5, 6];

/** Word search on the six reviews; reviews 4–6 use a 7×7 grid. */
export const WORD_SEARCH_GRID_SIZES: Readonly<Record<number, 6 | 7>> = {
  4: 6,
  7: 6,
  10: 6,
  13: 7,
  16: 7,
  19: 7,
};

/** Sentence building needs stage 2 (a pictured thing to build about). */
export const SENTENCE_BUILDER_FIRST_STAGE = 2;

/** Color-by-text units (a thing to color); it takes the sentence-match round. */
export const COLOR_BY_TEXT_UNITS: readonly number[] = [1, 2, 5, 6, 8, 9, 10, 11];

/** Reviews whose first spelling round is case-pair. */
export const CASE_PAIR_REVIEW_STAGES: readonly number[] = [4, 7, 10];

/** Number-the-pictures: first picture-story stage to the last. */
export const NUMBER_PICTURES_STAGES = { first: 6, last: LOOK_WB_LAST_STAGE } as const;

/**
 * Units whose lesson ends with the pack's value-check round instead of the sentence builder
 * (the owner's approved exception to the conditional-replacement rule: the builder held that
 * round alone). The other lessons, the Starter, the reviews and the Starters stages keep
 * their scripts, and a scheduled lesson without a pack item still builds a sentence.
 */
export const VALUE_CHECK_UNITS: readonly number[] = [1, 2, 3, 5, 6, 7, 9, 10, 11];
