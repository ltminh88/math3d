// One own-written extra-book item: the stage it belongs to, the skill of the script slot it
// fills (the slot's own-fallback skill where the slot has one; scoring stays with the planned slot),
// its kind, and the written payload the adapter in engine/look-ex-own-item.ts builds the
// existing item shape from. No new kind: every payload names a kind the game already plays.

import type { EnglishSkillId } from '../../english-types';

interface OwnBase {
  readonly stage: number;
  readonly skillId: EnglishSkillId;
}

/** Pick the first letter of `word` (its picture shows instead of the word). */
export interface LetterPickOwn extends OwnBase {
  readonly kind: 'letter-pick';
  readonly word: string;
}

/** Spell `word` from its letter tiles under its picture. */
export interface SpellOwn extends OwnBase {
  readonly kind: 'order-words';
  readonly word: string;
}

/**
 * Match three taught words to their pictures. On a sentence-match slot each word carries
 * its own sentence instead: the board shows the sentences, the pictures stay the words'.
 */
export interface MatchOwn extends OwnBase {
  readonly kind: 'match-pairs';
  readonly words: readonly [string, string, string];
  readonly sentences?: readonly [string, string, string];
}

/** Build `sentence` from word cards; `word` is the picture that goes with it. */
export interface BuilderOwn extends OwnBase {
  readonly kind: 'sentence-builder';
  readonly sentence: string;
  readonly word: string;
}

/** Read the short text and answer a question it states outright. */
export interface ReadOwn extends OwnBase {
  readonly kind: 'read-and-answer';
  readonly text: readonly string[];
  readonly question: string;
  readonly choices: readonly string[];
  readonly answer: string;
}

/** Color the named thing the named color; both distractor pairs are clearly unlike. */
export interface ColorOwn extends OwnBase {
  readonly kind: 'color-by-text';
  readonly object: string;
  readonly objectDistractors: readonly [string, string];
  readonly color: string;
  readonly colorDistractors: readonly [string, string];
}

/** Judge `sentence` against the pictures of `pictureWords`. */
export interface TrueFalseOwn extends OwnBase {
  readonly kind: 'true-false';
  readonly sentence: string;
  readonly answer: boolean;
  readonly pictureWords: readonly string[];
}

/** Fill the blank at `blankIndex`; `options` holds the blank's word and its rivals. */
export interface FillOwn extends OwnBase {
  readonly kind: 'fill-pattern';
  readonly sentence: readonly string[];
  readonly blankIndex: number;
  readonly options: readonly string[];
  readonly question?: string;
  /** The picture-fill prompt word, when the slot shows a picture. */
  readonly pictureWord?: string;
}

/** Find every listed word in the letter grid (4 words in 6×6, 5 in 7×7). */
export interface WordSearchOwn extends OwnBase {
  readonly kind: 'word-search';
  readonly words: readonly string[];
}

export type LookExOwnEntry =
  | LetterPickOwn
  | SpellOwn
  | MatchOwn
  | BuilderOwn
  | ReadOwn
  | ColorOwn
  | TrueFalseOwn
  | FillOwn
  | WordSearchOwn;
