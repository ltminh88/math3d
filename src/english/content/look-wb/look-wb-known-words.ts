// The LOOK words a workbook stage has taught by then: its own word skills and every earlier
// stage's. Workbook content gates on it, so a child never meets a word before its lesson.
import { LOOK_SKILL_WORDS } from '../look/look-units';
import { LOOK_WB_UNITS } from './look-wb-units';

export function lookWbKnownWords(stage: number): Set<string> {
  const known = new Set<string>();
  for (const unit of LOOK_WB_UNITS) {
    if (unit.stage > stage) continue;
    for (const skillId of unit.skillIds) {
      for (const word of LOOK_SKILL_WORDS[skillId] ?? []) known.add(word.word);
    }
  }
  return known;
}
