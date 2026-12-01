// letter-pick generator (Phase 1B, pure): pick the letter for the cue.
import { pick, type Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { ALPHABET, blockLetters, letterChoices, pickSingleWord, pickWord } from './item-shared';

export function letterPickItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  if (skillId === 'en-alphabet-order') {
    const prompt = pick(rng, ALPHABET.slice(0, 25).split(''));
    const answer = ALPHABET[ALPHABET.indexOf(prompt) + 1] as string;
    return {
      kind: 'letter-pick',
      skillId,
      source: 'own',
      prompt,
      choices: letterChoices(answer, tier, ALPHABET.split(''), rng),
      answer,
    };
  }
  // Look short vowels (Phase 4): the CVC word shows its vowel as a blank
  // ("c_t"), and the child picks the vowel from the five vowels.
  if (skillId === 'en-look-phonics-short-vowels') {
    const word = pickWord(skillId, unit, rng);
    const answer = word.word[1] as string;
    const prompt = `${word.word[0]}_${word.word.slice(2)}`;
    return {
      kind: 'letter-pick',
      skillId,
      source: 'own',
      prompt,
      choices: letterChoices(answer, tier, ['a', 'e', 'i', 'o', 'u'], rng),
      answer,
    };
  }
  // R241: phrases stay out of the letter/sound pool — only single words.
  const word = pickSingleWord(skillId, unit, rng);
  const answer = word.word[0] as string;
  return {
    kind: 'letter-pick',
    skillId,
    source: 'own',
    prompt: word.word,
    choices: letterChoices(answer, tier, blockLetters(skillId), rng),
    answer,
    // R146: the widget shows this picture instead of the word.
    picture: word.picture ?? null,
  };
}
