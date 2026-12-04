// The LOOK words a workbook stage has taught by then: its own word units and every earlier
// stage's. Workbook content gates on it, so a child never meets a word before its lesson.
import type { EnglishSkillId, EnglishWord } from '../../english-types';
import { LOOK_SKILL_WORDS } from '../look/look-units';
import { LOOK_STARTER_WORDS } from '../look/look-word-bank-starter';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

/** The words of one LOOK unit (0 = the Starter words). */
export const lookUnitWords = (unit: number): readonly EnglishWord[] =>
  unit === 0 ? LOOK_STARTER_WORDS : (LOOK_SKILL_WORDS[`en-look-u${unit}-words`] ?? []);

/** The LOOK words skill of a unit (1–12). */
export const lookWordsSkill = (unit: number): EnglishSkillId =>
  `en-look-u${unit}-words` as EnglishSkillId;

/** Every word taught by `stage`, once each, in teaching order. */
export function lookWbKnownWordList(stage: number): EnglishWord[] {
  const known = new Map<string, EnglishWord>();
  for (const row of LOOK_WB_STAGE_TABLE) {
    if (row.stage > stage) continue;
    for (const unit of row.wordUnits) {
      for (const word of lookUnitWords(unit)) if (!known.has(word.word)) known.set(word.word, word);
    }
  }
  return [...known.values()];
}

export function lookWbKnownWords(stage: number): Set<string> {
  return new Set(lookWbKnownWordList(stage).map((w) => w.word));
}
