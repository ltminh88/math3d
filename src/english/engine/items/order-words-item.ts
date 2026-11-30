// order-words generator (Phase 1B, pure): tap the word tiles into the one correct order.
import type { Rng } from '../../../learning/seeded-rng';
import type { EnglishItem, EnglishSkillId } from '../../english-types';
import { patternWords } from './item-shared';

export function orderWordsItem(skillId: EnglishSkillId, rng: Rng): EnglishItem {
  const { words, question } = patternWords(skillId, rng);
  return { kind: 'order-words', skillId, source: 'own', words, ...(question ? { question } : {}) };
}
