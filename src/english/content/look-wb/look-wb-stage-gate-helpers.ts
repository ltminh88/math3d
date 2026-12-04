// Test-side helpers for workbook content: which LOOK words a line uses, and the first workbook
// stage that has taught them all. Content tests compare each item's pinned `minStage` to it.
export { bankWordsIn } from './look-wb-bank-words';

import { lookWbKnownWords } from './look-wb-known-words';
import { LOOK_WB_UNITS } from './look-wb-units';

/** The first workbook stage that has taught every word in `needed` (undefined: none has). */
export const earliestStage = (needed: readonly string[]): number | undefined =>
  LOOK_WB_UNITS.map((u) => u.stage).find((stage) => {
    const known = lookWbKnownWords(stage);
    return needed.every((word) => known.has(word));
  });
