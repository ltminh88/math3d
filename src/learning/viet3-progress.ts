// The parent's grade-3 Vietnamese rows, one per block the child has met: how many of the
// block's open stages are passed, and how the last first tries across its skills went.
// The blocks and stages come from the one stage table, so a block not written yet has
// no row here either.
import { VIET3_BLOCKS, VIET3_STAGES } from '../viet3/viet3-stages';
import {
  type Grade1MathsProgressInput,
  type Grade1MathsProgressRow,
  type ProgressBlock,
  progressRows,
} from './grade1-maths-progress';

export type Viet3ProgressRow = Grade1MathsProgressRow;
export type Viet3ProgressInput = Grade1MathsProgressInput;

const BLOCKS: readonly ProgressBlock[] = VIET3_BLOCKS.map(({ block, from, to }) => {
  const rows = VIET3_STAGES.filter(({ stage }) => stage >= from && stage <= to);
  return {
    block,
    stages: rows.map(({ stage }) => stage),
    skills: rows.flatMap(({ skills }) => skills),
  };
});

export function viet3Progress(input: Viet3ProgressInput): Viet3ProgressRow[] {
  return progressRows(BLOCKS, input);
}
