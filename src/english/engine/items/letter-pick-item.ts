// letter-pick generator (Phase 1B, pure): pick the letter for the cue.
import { pick, type Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { bankWordsForLetter } from '../../content/cec-unit-helpers';
import type { EnglishItem, EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';
import { ALPHABET, blockLetters, letterChoices, pickWord, poolFor } from './item-shared';

/** How often a one-letter stage asks about another letter of its block. */
const NEIGHBOUR_SHARE = 0.5;

/**
 * A stage that teaches one letter would have that letter as the answer of every question, so a
 * child only had to press the letter in the title. It also asks about the other letters of its
 * block, with words the A–Z stages taught before it.
 */
function askedWords(
  unit: EnglishUnit,
  letters: readonly string[],
  pool: readonly EnglishWord[],
  rng: Rng,
): readonly EnglishWord[] {
  const own = /^[A-Z]$/.test(unit.title) ? unit.title.toLowerCase() : null;
  if (own === null) return pool;
  if (rng() >= NEIGHBOUR_SHARE) return pool.filter((w) => w.word.startsWith(own));
  return letters
    .filter((letter) => letter !== own)
    .flatMap((letter) => bankWordsForLetter(letter).filter((w) => w.word.startsWith(letter)));
}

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
  // A first-letter question also stays inside the block's letters: the u–x
  // pool holds x-containing words (box, taxi) for the other kinds, but
  // asking their first letter here would drill a letter outside the block.
  const letters = blockLetters(skillId);
  const pool = poolFor(skillId, unit).filter(
    (w) => !w.word.includes(' ') && letters.includes(w.word[0] as string),
  );
  if (pool.length === 0) throw new Error(`generateItem: empty single-word pool for ${skillId}`);
  const word = pick(rng, askedWords(unit, letters, pool, rng));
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
