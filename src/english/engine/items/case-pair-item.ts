// Case-pair generator (LOOK workbook, pure): one target letter from the review's phonics
// block and three unlike lowercase distractors from the same block, shuffled. Stages other
// than reviews 1–3 have no letters and throw.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import {
  casePairConfusable,
  casePairKeyWord,
  casePairLetters,
  casePairPrompt,
} from '../../content/look-wb/look-wb-case-pair';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export function casePairItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const letters = casePairLetters(contentStageOf(unit));
  if (letters.length === 0) {
    throw new Error(`case-pair: no case-pair letters for workbook stage ${unit.stage}`);
  }
  const letter = pick(rng, letters);
  const pool = letters.filter((other) => other !== letter && !casePairConfusable(letter, other));
  const choices = shuffle(rng, [letter, ...shuffle(rng, pool).slice(0, 3)]);
  return {
    kind: 'case-pair',
    skillId,
    source: 'own',
    prompt: casePairPrompt(letter),
    letter,
    keyWord: casePairKeyWord(letter),
    choices,
    answer: choices.indexOf(letter),
  };
}
