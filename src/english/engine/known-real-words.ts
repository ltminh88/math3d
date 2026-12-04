// Every plain lower-case word the game knows: both word banks and the LOOK pattern words. Content
// checks use it to make sure a puzzle hides no real word it did not mean to.
import { LOOK_PATTERN_SENTENCE_LIST } from '../content/look/look-patterns';
import { LOOK_WORD_BANK } from '../content/look/look-units';
import { ENGLISH_WORD_BANK } from '../content/word-bank';

let realWords: readonly string[] | null = null;

/** One-word entries of both word banks and the LOOK pattern words, lower case. */
export function knownRealWords(): readonly string[] {
  realWords ??= [
    ...new Set(
      [
        ...[...LOOK_WORD_BANK, ...ENGLISH_WORD_BANK].map((w) => w.word),
        ...LOOK_PATTERN_SENTENCE_LIST.flatMap((s) => s.words),
      ].map((w) => w.toLowerCase()),
    ),
  ].filter((w) => /^[a-z]+$/.test(w));
  return realWords;
}
