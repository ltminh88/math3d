// The parent's grade-1 Vietnamese rows, one per block the child has met: how many of the
// block's open stages are passed, and how the last first tries across its skills went.
// The subject stands in six blocks of four stages; each stage is one skill.
import { vietSkillId } from '../viet1/viet-item';
import {
  type Grade1MathsProgressInput,
  type Grade1MathsProgressRow,
  type ProgressBlock,
  progressRows,
} from './grade1-maths-progress';

export type Viet1ProgressRow = Grade1MathsProgressRow;
export type Viet1ProgressInput = Grade1MathsProgressInput;

/** Stages in one Vietnamese block. */
export const VIET1_BLOCK_STAGES = 4;
/** Blocks the subject holds: 24 stages in all. */
export const VIET1_BLOCKS = 6;

const BLOCKS: readonly ProgressBlock[] = Array.from({ length: VIET1_BLOCKS }, (_, i) => {
  const stages = Array.from(
    { length: VIET1_BLOCK_STAGES },
    (_, j) => i * VIET1_BLOCK_STAGES + j + 1,
  );
  return { block: i + 1, stages, skills: stages.map(vietSkillId) };
});

export function viet1Progress(input: Viet1ProgressInput): Viet1ProgressRow[] {
  return progressRows(BLOCKS, input);
}
