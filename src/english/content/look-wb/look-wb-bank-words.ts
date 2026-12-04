// The LOOK bank words or phrases a line of text uses. Workbook content gates on them: a stage may
// show only words it has taught.
import { lookWordByName } from '../look/look-units';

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
