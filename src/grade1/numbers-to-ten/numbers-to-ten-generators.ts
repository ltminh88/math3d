// The generator of every skill of block 1.
import type { Grade1Generator } from '../grade1-item';
import { countToFive } from './count-to-five';
import { countToTen } from './count-to-ten';
import { howManyAnd } from './how-many-and';
import { moreLess } from './more-less';
import { numberSequence } from './number-sequence';
import { signs } from './signs';

export const NUMBERS_TO_TEN_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-count-to-5': countToFive,
  'g1-count-to-10': countToTen,
  'g1-more-less': moreLess,
  'g1-signs': signs,
  'g1-how-many-and': howManyAnd,
  'g1-number-sequence': numberSequence,
};
