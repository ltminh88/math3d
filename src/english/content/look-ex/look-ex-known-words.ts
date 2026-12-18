// The LOOK words an extra-book stage has taught by then: its own word units and every earlier
// stage's. The stage's board and reading rounds gate on it, so a child never meets a word
// before its lesson.
import type { EnglishWord } from '../../english-types';
import { lookUnitWords } from '../look-wb/look-wb-known-words';
import { LOOK_EX_STAGE_TABLE } from './look-ex-stage-table';

/** Every word taught by `stage`, once each, in teaching order. */
export function lookExKnownWordList(stage: number): EnglishWord[] {
  const known = new Map<string, EnglishWord>();
  for (const row of LOOK_EX_STAGE_TABLE) {
    if (row.stage > stage) continue;
    for (const unit of row.wordUnits) {
      for (const word of lookUnitWords(unit)) if (!known.has(word.word)) known.set(word.word, word);
    }
  }
  return [...known.values()];
}
