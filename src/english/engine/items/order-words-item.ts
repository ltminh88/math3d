// order-words generator (Phase 1B, pure): tap the word tiles into the one correct order.
import type { Rng } from '../../../learning/seeded-rng';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { patternWords } from './pattern-sentence-words';

export function orderWordsItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const { words, question } = patternWords(skillId, rng, { unit, kind: 'order-words' });
  return { kind: 'order-words', skillId, source: 'own', words, ...(question ? { question } : {}) };
}
