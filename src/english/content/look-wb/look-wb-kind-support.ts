// Where each LOOK workbook variant can run; guard tests generate every case.

/** The last LOOK workbook stage. */
export const LOOK_WB_LAST_STAGE = 21;

/** Sentence match needs stage 2. */
export const SENTENCE_MATCH_FIRST_STAGE = 2;

/** Units whose pattern skill can make a picture fill. */
export const PICTURE_FILL_UNITS: readonly number[] = [1, 2, 5, 6];

/** Word search grid per review stage. */
export const WORD_SEARCH_GRID_SIZES: Readonly<Record<number, 6 | 7>> = {
  4: 6,
  7: 6,
  10: 6,
  13: 7,
  16: 7,
  19: 7,
};

/** Sentence building needs stage 2. */
export const SENTENCE_BUILDER_FIRST_STAGE = 2;

/** Units whose lesson runs color-by-text in the sentence-match round. */
export const COLOR_BY_TEXT_UNITS: readonly number[] = [1, 2, 5, 6, 8, 9, 10, 11];


/** Reviews whose first spelling round is case-pair. */
export const CASE_PAIR_REVIEW_STAGES: readonly number[] = [4, 7, 10];

/** Number-the-pictures stage range. */
export const NUMBER_PICTURES_STAGES = { first: 6, last: LOOK_WB_LAST_STAGE } as const;
