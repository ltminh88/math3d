// The Look sentences the run builds at play time, listed from their content
// tables so each gets a recorded clip (Web Speech was their only voice):
// the bare pattern sentences a Look listen-choose-sentence item speaks
// (punctuated, as the item shows them), and the LOOK workbook's own text —
// true/false sentences (every object, colour and number they combine),
// built sentences, match sentences, picture-story lines (both forms),
// picture-fill prompts and color-by-text sentences. Keys are the exact spoken text, so a question keeps
// its "?" and the clip has a question's voice.
import {
  CEC_TRUE_FALSE_OBJECTS,
  TRUE_FALSE_COLOR_WORDS,
} from '../../src/english/content/extra-true-false-words';
import { LOOK_PATTERN_SENTENCES } from '../../src/english/content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../src/english/content/look/look-patterns-questions';
import { BUILDER_SENTENCES } from '../../src/english/content/look-wb/look-wb-builder-sentences';
import {
  casePairHint,
  casePairLetters,
  casePairPrompt,
} from '../../src/english/content/look-wb/look-wb-case-pair';
import {
  COLOR_BY_TEXT_SCENES,
  colorByTextSentence,
} from '../../src/english/content/look-wb/look-wb-color-by-text';
import { PICTURE_FILL_UNITS } from '../../src/english/content/look-wb/look-wb-kind-support';
import { MATCH_SENTENCES } from '../../src/english/content/look-wb/look-wb-match-sentences';
import { PICTURE_STORIES } from '../../src/english/content/look-wb/look-wb-picture-stories';
import {
  PLACE_STICKER_SCENES,
  placeStickerInstruction,
} from '../../src/english/content/look-wb/look-wb-place-sticker';
import { punctuateSentence } from '../../src/english/engine/items/listen-sentence-item';
import { describedOrder } from '../../src/english/engine/items/number-pictures-item';
import {
  PICTURE_FILL_QUESTIONS,
  pictureFillSentences,
} from '../../src/english/engine/items/picture-fill-item';
import {
  TRUE_FALSE_COLORS,
  TRUE_FALSE_NUMBERS,
  TRUE_FALSE_OBJECTS,
} from '../../src/english/engine/items/true-false-item';
import { lookExOwnSpeakableTexts } from '../../src/english/engine/look-ex-own-item';

const UNITS = Array.from({ length: 12 }, (_, i) => i + 1);

/** Bare Look pattern sentences, punctuated as listen-choose-sentence speaks them. */
export function lookListenSentenceTexts(): string[] {
  return UNITS.flatMap((unit) =>
    [...(LOOK_PATTERN_SENTENCES[unit] ?? []), ...(LOOK_PATTERN_QUESTION_SENTENCES[unit] ?? [])].map(
      (s) => punctuateSentence(s.words.join(' ')),
    ),
  );
}

function trueFalseTexts(
  colors: readonly string[],
  objects: readonly { readonly word: string; readonly plural: string }[],
): string[] {
  return [
    ...colors.map((color) => `It's ${color}.`),
    ...objects.flatMap((o) => [
      `It's a ${o.word}.`,
      `There's a ${o.word}.`,
      ...TRUE_FALSE_NUMBERS.map((n) => `There are ${n} ${o.plural}.`),
    ]),
  ];
}

function pictureFillTexts(): string[] {
  return PICTURE_FILL_UNITS.flatMap((unit) =>
    pictureFillSentences(unit).map(
      (s) => `${PICTURE_FILL_QUESTIONS[s.question] ?? s.question} ${s.words.join(' ')}`,
    ),
  );
}

/** The LOOK workbook's own spoken sentences. */
export function lookWorkbookSentenceTexts(): string[] {
  return [
    ...trueFalseTexts(TRUE_FALSE_COLORS, TRUE_FALSE_OBJECTS),
    ...BUILDER_SENTENCES.map((s) => `${s.cards.join(' ')}.`),
    ...MATCH_SENTENCES.map((s) => s.sentence),
    ...PICTURE_STORIES.flatMap((story) => [
      ...story.steps.map((step) => step.line),
      ...describedOrder(story.steps),
    ]),
    ...pictureFillTexts(),
    ...PLACE_STICKER_SCENES.map((scene) => placeStickerInstruction(scene)),
    ...COLOR_BY_TEXT_SCENES.map(colorByTextSentence),
    ...casePairLetters(10).flatMap((letter) => [casePairPrompt(letter), casePairHint(letter)]),
    // The extra book's own-written items speak through the same Look map.
    ...lookExOwnSpeakableTexts().map((t) => t.text),
  ];
}

/**
 * What the kinds a CEC stage borrows from the workbook say: true/false about the CEC words, and
 * the letter pairs of the whole alphabet (the workbook leaves out look-alike pairs such as C c).
 * They stand in this map, not in the CEC one, because the workbook already says many of them.
 */
export function lentCecSentenceTexts(): string[] {
  return [
    ...trueFalseTexts(
      TRUE_FALSE_COLOR_WORDS,
      CEC_TRUE_FALSE_OBJECTS.map((word) => ({ word, plural: `${word}s` })),
    ),
    ...[...'abcdefghijklmnopqrstuvwxyz'].flatMap((letter) => [
      casePairPrompt(letter),
      casePairHint(letter),
    ]),
  ];
}
