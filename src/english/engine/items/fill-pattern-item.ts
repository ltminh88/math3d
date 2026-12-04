// fill-pattern generator (Phase 1B, pure): one blank in the sentence, 2–4 options.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { patternWords } from './pattern-sentence-words';

export function fillPatternItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const { words, keyWord, siblings, question } = patternWords(skillId, rng, {
    unit,
    kind: 'fill-pattern',
  });
  const blankIndex = words.length - 1;
  // Look fills show 2–3 options (tier 1: 2, tier 2–3: 3); CEC fills go to 4.
  const count = skillId.startsWith('en-look-')
    ? tier === 1
      ? 1
      : 2
    : tier === 1
      ? 1
      : tier === 2
        ? 2
        : 3;
  if (siblings.length < count) {
    throw new Error(
      `generateItem: need ${count + 1} sibling words for ${skillId}, bank has ${siblings.length + 1}`,
    );
  }
  const options = shuffle(rng, [keyWord, ...shuffle(rng, siblings).slice(0, count)]);
  return {
    kind: 'fill-pattern',
    skillId,
    source: 'own',
    sentence: words,
    blankIndex,
    options,
    ...(question ? { question } : {}),
  };
}
