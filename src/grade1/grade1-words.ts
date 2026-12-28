// The words of grade-1 maths in the child's language: a question, an answer, a hint, the name of a
// stage. A key lives in one table only: the shared one or the one of its block.
import type { PromptRef } from '../reasoning/reasoning-types';
import { thingNamedBy } from './countable-things';
import { keyNamedBy } from './grade1-block-words';
import { sharedGrade1Words } from './grade1-strings';
import { daysAndHoursWords } from './length-and-time/days-and-hours-strings';
import { numbersToTenWords } from './numbers-to-ten/numbers-to-ten-strings';
import { shapesAndPlaceWords } from './shapes-and-place/shapes-and-place-strings';
import { solidsAndPlaceWords } from './shapes-and-place/solids-and-place-strings';
import { groupsAndStoriesWords } from './within-ten/groups-and-stories-strings';
import { withinTenWords } from './within-ten/within-ten-strings';

export const GRADE1_WORD_TABLES = [
  sharedGrade1Words,
  numbersToTenWords,
  withinTenWords,
  groupsAndStoriesWords,
  shapesAndPlaceWords,
  solidsAndPlaceWords,
  daysAndHoursWords,
] as const;

export const hasGrade1Words = (key: string): boolean =>
  GRADE1_WORD_TABLES.some((table) => table.has(key));

function shownAs(value: string | number): string | number {
  const key = keyNamedBy(value);
  return key ? renderGrade1Prompt({ key }) : (thingNamedBy(value) ?? value);
}

/** The text of a prompt, with the things and days its parameters name. No key means no words. */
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
