// The generators of block 4, one file for each stage.
import type { Grade1Generator } from '../grade1-item';
import { addTo100, subtractTo100 } from './add-and-subtract';
import { columnSums } from './column-sums';
import { wordProblems100 } from './word-problems';

export const ADD_SUBTRACT_100_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-add-100': addTo100,
  'g1-subtract-100': subtractTo100,
  'g1-column-sums': columnSums,
  'g1-word-problems-100': wordProblems100,
};
