// letter-pick generator (Phase 1B, pure): pick the letter for the cue.
import { pick, type Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { bankWordsForLetter } from '../../content/cec-unit-helpers';
import type { EnglishItem, EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';
import { ALPHABET, blockLetters, letterChoices, pickWord, poolFor } from './item-shared';

/** How often a one-letter stage asks about another letter of its block. */
const NEIGHBOUR_SHARE = 0.5;

/** X has two words that a picture can show, every other letter has seven or more. */
const FEW_WORDS = 5;

/** Whose words a one-letter stage asks about: its own letter's or another's of its block. */
export type AskedLetter = 'own' | 'neighbour';

/** The letter of a stage that teaches one letter only. */
const onlyLetter = (unit: EnglishUnit): string | null =>
  /^[A-Z]$/.test(unit.title) ? unit.title.toLowerCase() : null;

const wordsFrom = (letter: string): EnglishWord[] =>
  bankWordsForLetter(letter).filter((w) => w.word.startsWith(letter));

const toss = (rng: Rng): AskedLetter => (rng() >= NEIGHBOUR_SHARE ? 'own' : 'neighbour');

/**
 * Whose words the next question of a stage uses, if that is to be settled before the draw looks for
 * a word not met yet; otherwise every try of the draw tosses anew. That way a letter with few words,
 * all of them met, loses to the new ones of its neighbours: the stage of X asked about X once in
 * fourteen questions.
 */
export function letterSettledFirst(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): AskedLetter | undefined {
  const own = onlyLetter(unit);
  if (own === null || !skillId.startsWith('en-letters-')) return undefined;
  return wordsFrom(own).length < FEW_WORDS ? toss(rng) : undefined;
}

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
  asked: AskedLetter | undefined,
): readonly EnglishWord[] {
  const own = onlyLetter(unit);
  if (own === null) return pool;
  if ((asked ?? toss(rng)) === 'own') return pool.filter((w) => w.word.startsWith(own));
  return letters.filter((letter) => letter !== own).flatMap(wordsFrom);
}

export function letterPickItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  asked?: AskedLetter,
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
      word: word.word,
      choices: letterChoices(answer, tier, ['a', 'e', 'i', 'o', 'u'], rng),
      answer,
      picture: word.picture ?? null,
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
  const word = pick(rng, askedWords(unit, letters, pool, rng, asked));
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
