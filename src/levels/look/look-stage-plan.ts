// Stage plan for the Look islet (Phase 1A, pure): the count + block starts
// the main chunk needs (level definition, gate), plus the gate constants.
// Stage names live in the book only (english-books.ts derives them from the
// unit table); the run itself is Phase 4's content behind `startEnglishRun`.

/** Stages inside the Look islet (52: 8 legacy + 44 appended in 2B). */
export const LOOK_STAGES = 52;

/**
 * First stage of each block: the 8 legacy stages, the 2-stage Starter
 * block, then the six 7-stage two-unit blocks. The stage-plan test derives
 * these from the unit table's `block` changes, so they must move together.
 */
export const LOOK_BLOCK_STARTS: readonly number[] = [1, 9, 11, 18, 25, 32, 39, 46];

/** Stages that keep the old 1-star gate (Phase 0: 1–8). */
export const LOOK_LEGACY_STAGES = 8;

/** Stars needed to open a stage after a legacy stage (Phase 0: 2). */
export const LOOK_UNLOCK_STARS = 2;
