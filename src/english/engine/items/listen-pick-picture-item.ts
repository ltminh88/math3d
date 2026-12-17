// listen-pick-picture generator (Phase 1B, pure): hear the word, tap its picture.
import type { Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { clearChoiceWords, isWorkbookLikeUnit } from '../../content/look-wb/look-wb-item-rules';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { choiceWords, pickWord, poolFor } from './item-shared';

export function listenPickPictureItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const pool = poolFor(skillId, unit);
  const word = pickWord(skillId, unit, rng);
  const count = tier === 1 ? 2 : 3;
  const pickChoices = isWorkbookLikeUnit(unit) ? clearChoiceWords : choiceWords;
  const choices = pickChoices(word, count, pool, rng).map((w) => ({
    word: w.word,
    picture: w.picture ?? '🖼️',
  }));
  return {
    kind: 'listen-pick-picture',
    skillId,
    source: 'own',
    word: word.word,
    choices,
    ...(tier === 3 ? { listenOnly: true } : {}),
  };
}
