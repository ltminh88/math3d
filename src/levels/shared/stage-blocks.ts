// Stage blocks (expansion Phase 2A, pure): group a level's stages by the stage
// plan's block starts, so the English home and the map replay list render one
// collapsible block per group instead of one flat list. `passed`/`stars` come
// from the same stage gate the run reads (level-stages.ts); the current block
// is the block holding `nextStage` (first stage with no star, or the last).
import { nextStage, type StageProgress, stageStatus } from './level-stages';

export interface StageBlock {
  /** First stage of the block (1-based). */
  readonly from: number;
  /** Last stage of the block (inclusive). */
  readonly to: number;
  /** Stages inside the block with at least 1 star. */
  readonly passed: number;
  /** Total stars earned inside the block. */
  readonly stars: number;
  /** True for the block holding `nextStage` (open on load). */
  readonly open: boolean;
}

/** First stage of each block, cleaned: integers in range, sorted, starting at 1. */
function blockStartsOf(stages: number, blockStarts: readonly number[]): number[] {
  const starts = [...new Set(blockStarts)]
    .filter((s) => Number.isInteger(s) && s >= 1 && s <= stages)
    .sort((a, b) => a - b);
  if (starts[0] !== 1) starts.unshift(1);
  return starts;
}

/**
 * Blocks for `stages` stages. Out-of-range/duplicate starts are ignored; an
 * empty list means one block. `progress` carries the stage stars (and the
 * legacy/unlock gate) the statuses are read from.
 */
export function groupStages(
  stages: number,
  blockStarts: readonly number[],
  progress: StageProgress,
): StageBlock[] {
  if (!Number.isInteger(stages) || stages < 1) return [];
  const starts = blockStartsOf(stages, blockStarts);
  const next = nextStage(progress);
  return starts.map((from, index) => {
    const to = (starts[index + 1] ?? stages + 1) - 1;
    let passed = 0;
    let stars = 0;
    for (let stage = from; stage <= to; stage++) {
      if (stageStatus(progress, stage) === 'completed') passed++;
      stars += progress.stageStars[stage - 1] ?? 0;
    }
    return { from, to, passed, stars, open: next >= from && next <= to };
  });
}
