// The generators of block 3, one file for each stage.
import type { Grade1Generator } from '../grade1-item';
import { compareAndOrder } from './compare-and-order';
import { hundredChart } from './hundred-chart-question';
import { readWriteNumbers } from './read-write-numbers';
import { tensAndOnes } from './tens-and-ones';
import { toTwenty } from './to-twenty';

export const TO_ONE_HUNDRED_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-to-twenty': toTwenty,
  'g1-tens-and-ones': tensAndOnes,
  'g1-read-write-numbers': readWriteNumbers,
  'g1-compare-order-100': compareAndOrder,
  'g1-hundred-chart': hundredChart,
};
