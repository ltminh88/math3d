// Round script of every LOOK stage, following the lesson rhythm (L1 Words ×2, L2 Grammar,
// L3 Reading ×2, L4 Grammar, L5 Phonics, L6 Value); a kind a stage cannot run is swapped
// for one it can. No plain fill or word order: without a picture every fill option can be
// true, and a hint can place tiles until one is left, which would pay for help.
import type { EnglishScriptSlot, EnglishSkillId } from '../../english-types';
import {
  CASE_PAIR_REVIEW_STAGES,
  COLOR_BY_TEXT_UNITS,
  NUMBER_PICTURES_STAGES,
  PICTURE_FILL_UNITS,
  VALUE_CHECK_UNITS,
} from './look-wb-kind-support';
import { lookWordsSkill } from './look-wb-known-words';
import type { LookWbStageRow } from './look-wb-stage-table';

const slot = (skillId: EnglishSkillId, kind: EnglishScriptSlot['kind']): EnglishScriptSlot => ({
  skillId,
  kind,
});

const pictureFill = (unit: number): EnglishScriptSlot => ({
  skillId: `en-look-u${unit}-pattern` as EnglishSkillId,
  kind: 'fill-pattern',
  pictureFill: true,
});

const TRUE_FALSE = slot('en-lwb-true-false', 'true-false');
const TRUE_FALSE_SINGLE: EnglishScriptSlot = { ...TRUE_FALSE, trueFalseLayout: 'single' };
const TRUE_FALSE_ROW: EnglishScriptSlot = { ...TRUE_FALSE, trueFalseLayout: 'row' };
const NUMBER_PICTURES = slot('en-lwb-picture-order', 'number-pictures');
const SENTENCE_MATCH = slot('en-lwb-sentence-match', 'match-pairs');
const SPELL = slot('en-lwb-spell', 'order-words');
const FIRST_LETTER = slot('en-look-phonics-initial', 'letter-pick');
const BUILDER = slot('en-lwb-sentence-builder', 'sentence-builder');
const PLACE_STICKER = slot('en-lwb-place-sticker', 'place-sticker');
const COLOR_BY_TEXT = slot('en-lwb-color-by-text', 'color-by-text');
const CASE_PAIR = slot('en-lwb-case-pair', 'case-pair');
const WORD_SEARCH = slot('en-lwb-word-search', 'word-search');
const READING = slot('en-look-read-answer', 'read-and-answer');

const canNumberPictures = (stage: number): boolean =>
  stage >= NUMBER_PICTURES_STAGES.first && stage <= NUMBER_PICTURES_STAGES.last;

const hasPictureFill = (unit: number): boolean => PICTURE_FILL_UNITS.includes(unit);

/** A scheduled lesson's last round: the pack's sentence and clip with three drawn scenes.
 * The game cannot write that sentence itself, so own play builds a sentence as before. */
const valueCheck = (unit: number): EnglishScriptSlot => ({
  skillId: 'en-lwb-value-check',
  kind: 'value-check',
  valueCheckUnit: unit,
  ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
});

/** The Starter: numbers, colors and greetings from the LOOK Starter words. */
const STARTER_SCRIPT: readonly EnglishScriptSlot[] = [
  slot('en-look-starter-numbers', 'listen-pick-picture'),
  slot('en-look-starter-colors', 'listen-pick-picture'),
  slot('en-look-starter-greetings', 'match-pairs'),
  slot('en-look-starter-numbers', 'match-pairs'),
  slot('en-look-starter-colors', 'match-pairs'),
  slot('en-look-starter-greetings', 'listen-pick-picture'),
  slot('en-look-starter-numbers', 'listen-pick-picture'),
  slot('en-look-starter-colors', 'listen-pick-picture'),
];

/**
 * A lesson: L2 picture fill where the unit's sentences can make one, else the second
 * true/false round goes to place-sticker (a new form only replaces a duplicated old one).
 * L3 numbers a story from stage 6 (before that, spelling), then color-by-text takes the
 * sentence-match round where the unit teaches a thing to color. L5: first letter U1–U6,
 * spelling U7–U12. The last round is the pack's value check in the nine scheduled units
 * (the sentence builder stays its own fallback), the builder itself in the other three.
 */
function lessonScript(unit: number, stage: number): EnglishScriptSlot[] {
  const words = lookWordsSkill(unit);
  const grammar = hasPictureFill(unit) ? pictureFill(unit) : PLACE_STICKER;
  const reading = canNumberPictures(stage) ? NUMBER_PICTURES : SPELL;
  return [
    slot(words, 'match-pairs'),
    slot(words, 'listen-pick-picture'),
    grammar,
    reading,
    COLOR_BY_TEXT_UNITS.includes(unit) ? COLOR_BY_TEXT : SENTENCE_MATCH,
    TRUE_FALSE,
    unit <= 6 ? FIRST_LETTER : SPELL,
    VALUE_CHECK_UNITS.includes(unit) ? valueCheck(unit) : BUILDER,
  ];
}

/**
 * A review: two word searches, two spellings (reviews 1–3 give the first to case-pair),
 * a first letter, two true/false checks, a sentence board, a reading; last round picture
 * fill after reviews 1 and 3, else number-pictures.
 */
function reviewScript([odd, even]: readonly number[], stage: number): EnglishScriptSlot[] {
  const fillUnit = [even, odd].find((unit) => unit !== undefined && hasPictureFill(unit));
  const block = (stage - 1) / 3;
  const last = block % 2 === 1 && fillUnit !== undefined ? pictureFill(fillUnit) : NUMBER_PICTURES;
  return [
    WORD_SEARCH,
    CASE_PAIR_REVIEW_STAGES.includes(stage) ? CASE_PAIR : SPELL,
    FIRST_LETTER,
    TRUE_FALSE,
    SENTENCE_MATCH,
    WORD_SEARCH,
    SPELL,
    READING,
    TRUE_FALSE,
    last,
  ];
}

/** Starters 1: Reading & Writing parts 1–3 (true/false, spelling). */
const STARTERS_ONE: readonly EnglishScriptSlot[] = [
  TRUE_FALSE_SINGLE,
  TRUE_FALSE_SINGLE,
  SPELL,
  TRUE_FALSE_SINGLE,
  SPELL,
  TRUE_FALSE_ROW,
  SPELL,
  TRUE_FALSE_ROW,
];

/** Starters 2: parts 4–5 (a word under a picture, answers about a text) and listening. */
const STARTERS_TWO: readonly EnglishScriptSlot[] = [
  pictureFill(2),
  READING,
  slot(lookWordsSkill(10), 'listen-pick-picture'),
  pictureFill(5),
  READING,
  slot(lookWordsSkill(11), 'listen-pick-picture'),
  pictureFill(6),
  READING,
];

export function lookWbStageScript(row: LookWbStageRow): readonly EnglishScriptSlot[] {
  switch (row.kind) {
    case 'starter':
      return STARTER_SCRIPT;
    case 'lesson':
      return lessonScript(row.wordUnits[0] as number, row.stage);
    case 'review':
      return reviewScript(row.wordUnits, row.stage);
    case 'starters':
      return row.stage === 20 ? STARTERS_ONE : STARTERS_TWO;
  }
}
