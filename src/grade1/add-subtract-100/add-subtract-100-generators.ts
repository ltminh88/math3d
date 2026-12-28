// The generators of block 4, one file for each stage.
import type { Grade1Generator } from '../grade1-item';
import { roundTens, twoDigitOneDigit } from './add-and-subtract';
import { columnSums } from './column-sums';
import { wordProblems100 } from './word-problems';

export const ADD_SUBTRACT_100_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-round-tens': roundTens,
  'g1-two-digit-one-digit': twoDigitOneDigit,
  'g1-column-sums': columnSums,
  'g1-word-problems-100': wordProblems100,
};
