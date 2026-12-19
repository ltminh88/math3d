// The sentence lines own-written extra-book entries show the child, and every line
// of the written sentence banks. Shared by the generator guard test and the twin
// report tool so both read the same lines the same way.
import { LOOK_PATTERN_SENTENCES } from '../look/look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCES,
  LOOK_STARTER_PATTERN_SENTENCES,
} from '../look/look-patterns-questions';
import { LOOK_READING_TEXTS } from '../look/look-reading-texts';
import { BUILDER_SENTENCES } from '../look-wb/look-wb-builder-sentences';
import { COLOR_BY_TEXT_SCENES, colorByTextSentence } from '../look-wb/look-wb-color-by-text';
import { MATCH_SENTENCES } from '../look-wb/look-wb-match-sentences';
import { PICTURE_STORIES } from '../look-wb/look-wb-picture-stories';
import { PLACE_STICKER_SCENES, placeStickerInstruction } from '../look-wb/look-wb-place-sticker';
import type { LookExOwnEntry } from './look-ex-own-item-types';

/** The sentence lines one own-written entry shows the child. */
export function ownLines(entry: LookExOwnEntry): string[] {
  switch (entry.kind) {
    case 'sentence-builder':
      return [entry.sentence];
    case 'fill-pattern':
      return [entry.sentence.join(' '), ...(entry.question ? [entry.question] : [])];
    case 'true-false':
      return [entry.sentence];
    case 'color-by-text':
      return [`The ${entry.object} is ${entry.color}.`];
    case 'match-pairs':
      return entry.sentences ? [...entry.sentences] : [];
    case 'read-and-answer':
      return [...entry.text, entry.question];
    default:
      return [];
  }
}

/** The lines that carry the entry itself: a passage's text, a board's sentences, else its one sentence. */
export function ownMainLines(entry: LookExOwnEntry): string[] {
  if (entry.kind === 'read-and-answer') return [...entry.text];
  return ownLines(entry).slice(0, entry.kind === 'match-pairs' ? undefined : 1);
}

/** Every line of the written sentence banks, with the bank it came from. */
export function bankLines(): { bank: string; line: string }[] {
  const patternLines = (sentences: readonly { words: readonly string[]; question: string }[]) =>
    sentences.flatMap((s) => [s.words.join(' '), s.question]);
  return [
    ...BUILDER_SENTENCES.map((s) => ({ bank: 'builder', line: s.cards.join(' ') })),
    ...MATCH_SENTENCES.map((s) => ({ bank: 'match', line: s.sentence })),
    ...Object.values(LOOK_PATTERN_SENTENCES).flatMap((bank) =>
      patternLines(bank).map((line) => ({ bank: 'patterns', line })),
    ),
    ...Object.values(LOOK_PATTERN_QUESTION_SENTENCES).flatMap((bank) =>
      patternLines(bank).map((line) => ({ bank: 'pattern-questions', line })),
    ),
    ...patternLines(LOOK_STARTER_PATTERN_SENTENCES).map((line) => ({
      bank: 'starter-patterns',
      line,
    })),
    ...LOOK_READING_TEXTS.flatMap((text) => [
      ...text.lines.map((line) => ({ bank: 'reading', line })),
      ...text.questions.map((q) => ({ bank: 'reading', line: q.prompt })),
    ]),
    ...COLOR_BY_TEXT_SCENES.map((scene) => ({
      bank: 'color-by-text',
      line: colorByTextSentence(scene),
    })),
    ...PICTURE_STORIES.flatMap((story) =>
      story.steps.map((step) => ({ bank: 'picture-stories', line: step.line })),
    ),
    ...PLACE_STICKER_SCENES.map((scene) => ({
      bank: 'place-sticker',
      line: placeStickerInstruction(scene),
    })),
  ];
}
