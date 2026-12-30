// The parent's grade-1 Vietnamese rows, one per block the child has met: how many of the
// block's open stages are passed, and how the last first tries across its skills went.
// The blocks and stages come from the one stage table, so a block not written yet has
// no row here either.
import { VIET1_BLOCKS, VIET1_STAGES } from '../levels/viet1/viet1-stages';
import {
  type Grade1MathsProgressInput,
  type Grade1MathsProgressRow,
  type ProgressBlock,
  progressRows,
} from './grade1-maths-progress';

export type Viet1ProgressRow = Grade1MathsProgressRow;
export type Viet1ProgressInput = Grade1MathsProgressInput;

const BLOCKS: readonly ProgressBlock[] = VIET1_BLOCKS.map(({ block, from, to }) => {
  const rows = VIET1_STAGES.filter(({ stage }) => stage >= from && stage <= to);
  return {
    block,
    stages: rows.map(({ stage }) => stage),
    skills: rows.flatMap(({ skills }) => skills),
  };
});

export function viet1Progress(input: Viet1ProgressInput): Viet1ProgressRow[] {
  return progressRows(BLOCKS, input);
}
