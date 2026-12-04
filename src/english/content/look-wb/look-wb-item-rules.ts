// Stricter rules the shared LOOK generators follow on a workbook stage (the LOOK book keeps its
// own behaviour): no two pictures on a board look alike, and a reading round asks only a question
// the text answers from three choices, using words the stage has taught. Which words a board may
// show at all is in look-wb-clear-pictures.ts.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import type { EnglishUnit, EnglishWord } from '../../english-types';
import {
  LOOK_READING_TEXTS,
  type LookReadingQuestion,
  type LookReadingText,
} from '../look/look-reading-texts';
import { bankWordsIn } from './look-wb-bank-words';
import { lookAlike } from './look-wb-look-alike-families';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

export const isLookWbUnit = (unit: Pick<EnglishUnit, 'id'>): boolean =>
  unit.id.startsWith('look-wb-unit-');

const clash = (a: EnglishWord, b: EnglishWord): boolean =>
  lookAlike(a.word, b.word) || (a.picture ?? a.word) === (b.picture ?? b.word);

/** Up to `count` words of `pool` (in its order) whose pictures are all clearly different. */
export function clearlyDifferent(
  pool: readonly EnglishWord[],
  count: number,
  taken: readonly EnglishWord[] = [],
): EnglishWord[] {
  const chosen: EnglishWord[] = [];
  for (const word of pool) {
    if (chosen.length === count) break;
    if (![...taken, ...chosen].some((other) => clash(word, other))) chosen.push(word);
  }
  return chosen;
}

/** `answer` plus `count` other words of `pool` that look nothing like it or each other. */
export function clearChoiceWords(
  answer: EnglishWord,
  count: number,
  pool: readonly EnglishWord[],
  rng: Rng,
): EnglishWord[] {
  const others = clearlyDifferent(shuffle(rng, [...pool]), count, [answer]);
  if (others.length < count) {
    throw new Error(`generateItem: need ${count} clearly different words besides ${answer.word}`);
  }
  return shuffle(rng, [answer, ...others]);
}

export interface WorkbookReading {
  readonly lines: readonly string[];
  readonly question: LookReadingQuestion;
}

/**
 * Reading questions for a workbook stage: three choices (two would let a hint leave only the
 * answer), never "What do I like?" (the child may like a wrong choice too), and every word in
 * the text, question and choices taught by the stage. A review reads its own units' texts when
 * it has the words for one; the Starters read any.
 */
export function lookWbReadings(unit: Pick<EnglishUnit, 'stage' | 'words'>): WorkbookReading[] {
  const all = taughtReadings(unit, LOOK_READING_TEXTS);
  const own = LOOK_WB_STAGE_TABLE.find((r) => r.stage === unit.stage)?.wordUnits ?? [];
  const ownReadings = taughtReadings(
    unit,
    LOOK_READING_TEXTS.filter((text) => own.includes(text.unit)),
  );
  return ownReadings.length > 0 ? ownReadings : all;
}

function taughtReadings(
  unit: Pick<EnglishUnit, 'words'>,
  texts: readonly LookReadingText[],
): WorkbookReading[] {
  const known = new Set(unit.words.map((w) => w.word));
  const taught = (text: string) => bankWordsIn(text).every((word) => known.has(word));
  return texts.flatMap((text) =>
    text.questions
      .filter(
        (q) =>
          q.choices.length >= 3 &&
          q.prompt !== 'What do I like?' &&
          [...text.lines, q.prompt, ...q.choices].every(taught),
      )
      .map((question) => ({ lines: text.lines, question })),
  );
}
