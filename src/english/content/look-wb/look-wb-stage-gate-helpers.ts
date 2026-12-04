// Test-side helpers for workbook content: which LOOK words a line uses, and the first workbook
// stage that has taught them all. Content tests compare each item's pinned `minStage` to it.
import { lookWordByName } from '../look/look-units';
import { lookWbKnownWords } from './look-wb-known-words';
import { LOOK_WB_UNITS } from './look-wb-units';

/** The LOOK bank words or phrases in a line (longest phrase first, so "good morning" never also
 * counts as "good"; a plural counts as its singular). */
export function bankWordsIn(line: string): string[] {
  const tokens = line
    .toLowerCase()
    .replace(/[.,!?]/g, '')
    .split(' ');
  const found = new Set<string>();
  let i = 0;
  while (i < tokens.length) {
    let size = 3;
    for (; size >= 1; size--) {
      const phrase = tokens.slice(i, i + size).join(' ');
      const match = [phrase, phrase.replace(/s$/, '')].find((c) => lookWordByName(c));
      if (match && i + size <= tokens.length) {
        found.add(match);
        break;
      }
    }
    i += Math.max(size, 1);
  }
  return [...found];
}

/** The first workbook stage that has taught every word in `needed` (undefined: none has). */
export const earliestStage = (needed: readonly string[]): number | undefined =>
  LOOK_WB_UNITS.map((u) => u.stage).find((stage) => {
    const known = lookWbKnownWords(stage);
    return needed.every((word) => known.has(word));
  });
