// Stage plan for the Look islet (Phase 1A, pure): the count + block starts
// the main chunk needs (level definition, gate), plus the gate constants.
// Stage names live in the book only (english-books.ts derives them from the
// unit table); the run itself is Phase 4's content behind `startEnglishRun`.

/** Stages inside the Look islet (8, as in the plan). Handed to 2B for the append. */
export const LOOK_STAGES = 8;

/** First stage of each block (today one block: the 8 stages). Handed to 1B/2B. */
export const LOOK_BLOCK_STARTS: readonly number[] = [1];

/** Stages that keep the old 1-star gate (Phase 0: 1–8). */
export const LOOK_LEGACY_STAGES = 8;

/** Stars needed to open a stage after a legacy stage (Phase 0: 2). */
export const LOOK_UNLOCK_STARS = 2;
