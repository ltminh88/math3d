// Where each LOOK workbook variant can run; guard tests generate every supported case and
// see every other one throw.

/** The last LOOK workbook stage. */
export const LOOK_WB_LAST_STAGE = 21;

/** Sentence match needs stage 2 (enough pictured words for a board). */
export const SENTENCE_MATCH_FIRST_STAGE = 2;

/**
 * Units whose pattern skill can make a picture fill (the sentence is about the picture, so a
 * wrong word makes it false); the others' sentences can stay true of a wrong word or picture.
 */
export const PICTURE_FILL_UNITS: readonly number[] = [1, 2, 5, 6];

/** Word search runs on the six review stages; the last three (reviews 4–6) use a 7×7 grid. */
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

/** Units whose lesson runs color-by-text (a thing to color); it takes the sentence-match round. */
export const COLOR_BY_TEXT_UNITS: readonly number[] = [1, 2, 5, 6, 8, 9, 10, 11];

/** Units whose lesson runs value-check in the sentence-match round. */
export const VALUE_CHECK_UNITS: readonly number[] = [3, 4, 7, 12];

/** Number-the-pictures runs from the first stage with a picture story to the last stage. */
export const NUMBER_PICTURES_STAGES = { first: 6, last: LOOK_WB_LAST_STAGE } as const;
