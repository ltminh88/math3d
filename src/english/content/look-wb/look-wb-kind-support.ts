// Where each LOOK workbook variant can run. A workbook script may only schedule a variant inside
// these bounds; the guard tests generate every supported case and see every other one throw.

/** The last LOOK workbook stage. */
export const LOOK_WB_LAST_STAGE = 21;

/** Sentence match needs stage 2: stage 1 has not taught enough pictured words for a board. */
export const SENTENCE_MATCH_FIRST_STAGE = 2;

/**
 * LOOK units whose pattern skill can make a picture fill: the sentence is about the picture
 * ("What's this?", "This is my ___"), so a wrong word makes a false sentence, and a pictured
 * sentence has two more pictured words in its own frame. Left out: U3 (every job looks alike),
 * U4, U7 and U10 (a wrong word can still be true of the child's family, town or taste), U8 (another
 * verb may also be true), U9 and U12 (no two sentences share a frame), U11 (it denies the picture).
 */
export const PICTURE_FILL_UNITS: readonly number[] = [1, 2, 5, 6];

/** Number-the-pictures runs from the first stage with a picture story to the last stage. */
export const NUMBER_PICTURES_STAGES = { first: 6, last: LOOK_WB_LAST_STAGE } as const;
