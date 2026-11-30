// match-pairs generator (Phase 1B, pure): tap each word, then its picture.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { poolFor } from './item-shared';

export function matchPairsItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const pool = poolFor(skillId, unit);
  if (pool.length < 3) {
    throw new Error(`generateItem: need 3 words for match-pairs, pool has ${pool.length}`);
  }
  const pairs = shuffle(rng, pool)
    .slice(0, 3)
    .map((w) => ({ word: w.word, picture: w.picture ?? '🖼️' }));
  return { kind: 'match-pairs', skillId, source: 'own', pairs };
}
