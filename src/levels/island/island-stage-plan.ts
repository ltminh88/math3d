// Stage plan for the island (Phase 1A, pure): the count + block starts the
// main chunk needs (level definition, gate), plus the gate constants. Stage
// names live in the book only (english-books.ts derives them from the unit
// table); the run itself is Phase 1B's engine behind `startEnglishRun`.

/** Stages inside the island (49: the 8 letter-block stages + the 41 CEC units). */
export const ISLAND_STAGES = 49;

/** First stage of each block (the 8-stage legacy block, then the 7 CEC blocks). */
export const ISLAND_BLOCK_STARTS: readonly number[] = [1, 9, 16, 22, 28, 34, 40, 46];

/** Stages that keep the old 1-star gate (Phase 0: 1–8). */
export const ISLAND_LEGACY_STAGES = 8;

/** Stars needed to open a stage after a legacy stage (Phase 0: 2). */
export const ISLAND_UNLOCK_STARS = 2;
