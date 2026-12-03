// Stage status inside one level (phase 01, pure). A stage is open once the previous stage
// has at least 1 star; stage 1 is always open once the level gate is open (gate openness
// itself lives in level-progression.ts). `stageStars` is sparse: a missing entry is 0.
//
// Expansion Phase 0 adds the appended-stage gate: stages up to `legacyStages` keep the
// 1-star gate, later stages need `unlockStars` stars on the previous stage — except a
// stage that already has stars stays open (grandfather: an old save that earned a star
// on a later stage never loses it when the gate tightens).
export type StageStatus = 'locked' | 'open' | 'completed';

/** Saved stage stars by level id (the store's `levelProgress`, or a slice of it). */
export type StageLevels = Readonly<
  Record<string, { readonly stageStars: readonly number[] } | undefined>
>;

export interface StageProgress {
  /** Number of stages the level has (LevelDefinition.stages). */
  readonly stages: number;
  /** Best stars per stage; index 0 is stage 1. Missing entries count as 0. */
  readonly stageStars: readonly number[];
  /** Stages that keep the old 1-star gate (default: all of them). */
  readonly legacyStages?: number;
  /** Stars needed to open the stage after a legacy stage (default 1). */
  readonly unlockStars?: number;
  /** When present, decides whether a starless stage is open instead of the sequential gate. */
  readonly prereqMet?: (stage: number) => boolean;
}

const starsOf = (progress: StageProgress, stage: number): number =>
  progress.stageStars[stage - 1] ?? 0;

/** Stars the previous stage needs for `stage` to open (1 for a legacy stage). */
const need = (progress: StageProgress, stage: number): number =>
  stage <= (progress.legacyStages ?? progress.stages) ? 1 : (progress.unlockStars ?? 1);

/** 'locked' | 'open' | 'completed' for one stage (1-based). Out of range is 'locked'. */
export function stageStatus(progress: StageProgress, stage: number): StageStatus {
  if (!Number.isInteger(stage) || stage < 1 || stage > progress.stages) return 'locked';
  if (starsOf(progress, stage) >= 1) return 'completed';
  if (progress.prereqMet) return progress.prereqMet(stage) ? 'open' : 'locked';
  if (stage === 1) return 'open';
  return starsOf(progress, stage - 1) >= need(progress, stage - 1) ? 'open' : 'locked';
}

/** First stage with no star — the one the gate offers next. All done: replay the last.
 * With `prereqMet`, the first open stage with no star wins over a locked one. */
export function nextStage(progress: StageProgress): number {
  const { prereqMet } = progress;
  if (prereqMet) {
    for (let stage = 1; stage <= progress.stages; stage++) {
      if (starsOf(progress, stage) < 1 && prereqMet(stage)) return stage;
    }
  }
  for (let stage = 1; stage <= progress.stages; stage++) {
    if (starsOf(progress, stage) < 1) return stage;
  }
  return progress.stages;
}

/** How many stages have at least 1 star. */
export function stagesCompleted(progress: StageProgress): number {
  let done = 0;
  for (let stage = 1; stage <= progress.stages; stage++) {
    if (starsOf(progress, stage) >= 1) done++;
  }
  return done;
}
