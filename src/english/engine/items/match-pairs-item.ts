// match-pairs generator (Phase 1B, pure): tap each word, then its picture.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import { clearlyDifferent, isWorkbookLikeUnit } from '../../content/look-wb/look-wb-item-rules';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { firstToldApart, poolFor } from './item-shared';

export function matchPairsItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const pool = poolFor(skillId, unit);
  if (pool.length < 3) {
    throw new Error(`generateItem: need 3 words for match-pairs, pool has ${pool.length}`);
  }
  const shuffled = shuffle(rng, pool);
  // A workbook board never shows two pictures that look alike.
  const words = isWorkbookLikeUnit(unit)
    ? clearlyDifferent(shuffled, 3)
    : firstToldApart(shuffled, 3);
  if (words.length < 3) throw new Error('generateItem: need 3 clearly different words');
  const pairs = words.map((w) => ({ word: w.word, picture: w.picture ?? '🖼️' }));
  return { kind: 'match-pairs', skillId, source: 'own', pairs };
}
