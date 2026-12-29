// The generators of the two later skills of stages 4 and 11. They live in
// their own table so the block tables stay as they were.
import type { Grade1Generator } from '../grade1-item';
import { greatestLeast } from './greatest-least';
import { twoSigns } from './two-signs';

export const TWO_SIGNS_AND_GREATEST_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-greatest-least': greatestLeast,
  'g1-two-signs': twoSigns,
};
