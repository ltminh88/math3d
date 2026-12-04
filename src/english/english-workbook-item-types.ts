// Item shapes of the LOOK workbook's two larger kinds: find the words in a letter grid, and build
// a sentence from word cards.
import type { EnglishItemSource, EnglishSkillId } from './english-types';

/** One word hidden in the grid: it starts at (row, col) and reads left to right or top down. */
export interface WordSearchWord {
  readonly word: string;
  readonly picture: string;
  readonly row: number;
  readonly col: number;
  readonly across: boolean;
}

/**
 * Find every word in a square grid of lower-case letters by tapping its first and last letter.
 * `showWords`: the list shows the words; otherwise only their pictures, each with a speaker.
 */
export interface WordSearchItem {
  readonly kind: 'word-search';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly rows: readonly string[];
  readonly words: readonly WordSearchWord[];
  readonly showWords: boolean;
}

/**
 * Tap the word cards into the slots to build the one sentence that goes with the picture.
 * `cards` is that sentence in order; it ends with a full stop the board shows after the slots.
 * `showPicture`: the picture helps while building; otherwise it shows once the sentence is done.
 */
export interface SentenceBuilderItem {
  readonly kind: 'sentence-builder';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly cards: readonly string[];
  readonly picture: string;
  readonly showPicture: boolean;
}
