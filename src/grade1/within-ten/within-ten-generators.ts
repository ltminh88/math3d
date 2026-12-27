// The generator of every skill of block 2.
import type { Grade1Generator } from '../grade1-item';
import { addWithinTen, takeWithinTen } from './add-and-take-within-ten';
import { compareSums, matchSums } from './compare-and-match-sums';

export const WITHIN_TEN_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-add-within-10': addWithinTen,
  'g1-take-within-10': takeWithinTen,
  'g1-compare-sums': compareSums,
  'g1-match-sums': matchSums,
};
