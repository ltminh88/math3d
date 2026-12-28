// The stages of grade-1 maths in the order a child meets them. Every block lists its own, so two
// blocks can grow side by side. A stage's number is its place in the child's saved stars: it never
// changes its meaning, and new stages only come after the last one.
import { ADD_SUBTRACT_100_STAGES } from './add-subtract-100/add-subtract-100-stages';
import { LENGTH_AND_TIME_STAGES } from './length-and-time/length-and-time-stages';
import { NUMBERS_TO_TEN_STAGES } from './numbers-to-ten/numbers-to-ten-stages';
import { SHAPES_AND_PLACE_STAGES } from './shapes-and-place/shapes-and-place-stages';
import { TO_ONE_HUNDRED_STAGES } from './to-one-hundred/to-one-hundred-stages';
import { WITHIN_TEN_STAGES } from './within-ten/within-ten-stages';

export interface Grade1Stage {
  readonly stage: number;
  /** The skills a run of this stage asks. */
  readonly skills: readonly string[];
}

export interface Grade1Block {
  readonly block: number;
  /** First and last stage. The first one of every block is open from the start. */
  readonly from: number;
  readonly to: number;
}

export const GRADE1_BLOCKS: readonly Grade1Block[] = [
  { block: 1, from: 1, to: 6 },
  { block: 2, from: 7, to: 12 },
  { block: 3, from: 13, to: 17 },
  { block: 4, from: 18, to: 21 },
  { block: 5, from: 22, to: 25 },
  { block: 6, from: 26, to: 29 },
];

export const GRADE1_STAGES: readonly Grade1Stage[] = [
  ...NUMBERS_TO_TEN_STAGES,
  ...WITHIN_TEN_STAGES,
  ...TO_ONE_HUNDRED_STAGES,
  ...SHAPES_AND_PLACE_STAGES,
  ...ADD_SUBTRACT_100_STAGES,
  ...LENGTH_AND_TIME_STAGES,
];

/** Stages finished and read through. Only these reach a child. A block opens whole or not at
 * all, so the page never names a block whose later stages are still being written. */
export const GRADE1_READY_STAGES: readonly number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
];

export const blockOfStage = (stage: number): Grade1Block | undefined =>
  GRADE1_BLOCKS.find(({ from, to }) => stage >= from && stage <= to);
