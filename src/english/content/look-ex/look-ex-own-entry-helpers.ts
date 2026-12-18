// Constructors for one own-written extra-book entry, shared by the block files so each
// kind is written the same way in every block.
import type { EnglishSkillId } from '../../english-types';
import type { LookExOwnEntry } from './look-ex-own-item-types';

/** A sentence board: one sentence per word. */
export const match = (
  stage: number,
  skillId: EnglishSkillId,
  words: readonly [string, string, string],
  sentences?: readonly [string, string, string],
): LookExOwnEntry => ({
  stage,
  skillId,
  kind: 'match-pairs',
  words,
  ...(sentences ? { sentences } : {}),
});

export const builder = (stage: number, sentence: string, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-sentence-builder',
  kind: 'sentence-builder',
  sentence,
  word,
});

export const judge = (
  stage: number,
  sentence: string,
  answer: boolean,
  pictureWords: readonly string[],
): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-true-false',
  kind: 'true-false',
  sentence,
  answer,
  pictureWords,
});

export const read = (
  stage: number,
  text: readonly string[],
  question: string,
  choices: readonly string[],
  answer: string,
): LookExOwnEntry => ({
  stage,
  skillId: 'en-look-read-answer',
  kind: 'read-and-answer',
  text,
  question,
  choices,
  answer,
});

/**
 * A location fill: the sentence names a thing and blanks the place it is in
 * ("The bed is in the ___"), over the place's picture; `options` holds the place
 * and its rivals.
 */
export const fill = (
  stage: number,
  skillId: EnglishSkillId,
  sentence: readonly string[],
  options: readonly string[],
): LookExOwnEntry => ({
  stage,
  skillId,
  kind: 'fill-pattern',
  sentence,
  blankIndex: sentence.length - 1,
  options,
  pictureWord: sentence[sentence.length - 1] as string,
});
