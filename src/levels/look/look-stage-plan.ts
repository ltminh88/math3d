// Stage plan for the Look islet (Phase 3, pure): 8 stages of Look 1 English, 8 rounds
// per run. Stage names follow the Phase 4 stage plan (Starter, U1–2 … U11–12, review);
// the run itself (skills, items) is Phase 4's content behind `startEnglishRun`, and the
// book (ENGLISH_BOOKS.look) carries the same names — the test pins the two together.

/** Rounds per Look run (8, as in the plan). */
export const LOOK_ROUNDS = 8;

/** Stages inside the Look islet (8, as in the plan). */
export const LOOK_STAGES = 8;

/** The unit each stage drills, in plan order. */
export const LOOK_STAGE_NAMES: readonly string[] = [
  'Starter',
  'U1–2',
  'U3–4',
  'U5–6',
  'U7–8',
  'U9–10',
  'U11–12',
  'Review',
] as const;

/** The stage's unit (stage 1's unit outside 1–8). */
export function lookStageName(stage: number): string {
  return LOOK_STAGE_NAMES[stage - 1] ?? LOOK_STAGE_NAMES[0] ?? 'Starter';
}
