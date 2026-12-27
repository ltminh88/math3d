// The generator of every skill of block 1.
import type { Grade1Generator } from '../grade1-item';
import { countToFive } from './count-to-five';

export const NUMBERS_TO_TEN_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-count-to-5': countToFive,
};
