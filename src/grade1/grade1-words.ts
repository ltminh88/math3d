// The words of grade-1 maths in the child's language: a question, an answer, a hint, the name of a
// stage. A key lives in one table only: the shared one or the one of its block.

import { getLanguage } from '../i18n/i18n';
import { numberToEnglishWords } from '../numbers/number-words-en';
import { numberToVietnameseWords } from '../numbers/number-words-vi';
import type { PromptRef } from '../reasoning/reasoning-types';
import { addSubtract100Words } from './add-subtract-100/add-subtract-100-strings';
import { thingNamedBy } from './countable-things';
import { keyNamedBy } from './grade1-block-words';
import { sharedGrade1Words } from './grade1-strings';
import { daysAndHoursWords } from './length-and-time/days-and-hours-strings';
import { lengthsWords } from './length-and-time/lengths-strings';
import { numbersToTenWords } from './numbers-to-ten/numbers-to-ten-strings';
import { shapesAndPlaceWords } from './shapes-and-place/shapes-and-place-strings';
import { solidsAndPlaceWords } from './shapes-and-place/solids-and-place-strings';
import { toOneHundredWords } from './to-one-hundred/to-one-hundred-strings';
import { twoSignsAndGreatestWords } from './two-signs-and-greatest/two-signs-and-greatest-strings';
import { groupsAndStoriesWords } from './within-ten/groups-and-stories-strings';
import { withinTenWords } from './within-ten/within-ten-strings';

export const GRADE1_WORD_TABLES = [
  sharedGrade1Words,
  numbersToTenWords,
  withinTenWords,
  groupsAndStoriesWords,
  shapesAndPlaceWords,
  solidsAndPlaceWords,
  toOneHundredWords,
  addSubtract100Words,
  daysAndHoursWords,
  lengthsWords,
  twoSignsAndGreatestWords,
] as const;

export const hasGrade1Words = (key: string): boolean =>
  GRADE1_WORD_TABLES.some((table) => table.has(key));

/** `w:45` becomes the words of the number in the child's language: "bốn mươi lăm". */
const wordsNamedBy = (value: string | number): string | null => {
  if (typeof value !== 'string' || !value.startsWith('w:')) return null;
  const n = Number(value.slice(2));
  return getLanguage() === 'en' ? numberToEnglishWords(n) : numberToVietnameseWords(n);
};

function shownAs(value: string | number): string | number {
  const key = keyNamedBy(value);
  return key ? renderGrade1Prompt({ key }) : (thingNamedBy(value) ?? wordsNamedBy(value) ?? value);
}

/** The text of a prompt, with the things, days and numbers its parameters name. No key means no words. */
export function renderGrade1Prompt({ key, params = {} }: PromptRef): string {
  const shown = Object.fromEntries(
    Object.entries(params).map(([name, value]) => [name, shownAs(value)]),
  );
  return GRADE1_WORD_TABLES.find((table) => table.has(key))?.text(key, shown) ?? key;
}

/** What stands on the card of a stage. */
export const grade1StageName = (stage: number): string =>
  renderGrade1Prompt({ key: `stage${stage}` });

/** What VLM says while the stage is played. */
export const grade1StageGuide = (stage: number): string =>
  renderGrade1Prompt({ key: `guide${stage}` });

export const grade1BlockName = (block: number): string =>
  renderGrade1Prompt({ key: `block${block}` });
