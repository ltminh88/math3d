// CEC per-unit stage helpers (Phase 1B-units): the unit builder the 7
// `cec-units-block-*.ts` files share, so a block file lists only its own
// stages. Words are named, not pasted: `unitWords` resolves each name
// against the bank and throws on an unknown one (same contract as the
// `topicWords` helper `units.ts` used for stages 1–8).
import type { EnglishSkillId, EnglishUnit, EnglishWord } from '../english-types';
import { ENGLISH_TOPIC_WORDS } from './topics';
import { ENGLISH_WORD_BANK, wordByName } from './word-bank';

/** Bank words by name, deduped, in the order listed. */
export function unitWords(...names: readonly string[]): EnglishWord[] {
  const words = names.map((name) => {
    const word = wordByName(name);
    if (!word) throw new Error(`cec-unit-helpers: unknown word ${name}`);
    return word;
  });
  return [...new Map(words.map((w) => [w.word, w])).values()];
}

/** Topic words by topic, resolved to bank words. */
export function topicWords(...topics: (keyof typeof ENGLISH_TOPIC_WORDS)[]): EnglishWord[] {
  return topics.flatMap((t) =>
    ENGLISH_TOPIC_WORDS[t].map((name) => {
      const word = wordByName(name);
      if (!word) throw new Error(`cec-unit-helpers: topic ${t} references unknown word ${name}`);
      return word;
    }),
  );
}

/** One stage unit: `rounds` 10 for every appended stage (the plan's validated
 * '10 rounds, 2 of them review'; stages 1–8 stay 8), `kind: 'review'` for the
 * vocab reviews and the two alphabet-order stages. */
export function cecUnit(
  stage: number,
  title: string,
  skillIds: readonly EnglishSkillId[],
  words: readonly EnglishWord[],
  extra?: Pick<EnglishUnit, 'rounds' | 'kind' | 'block'>,
): EnglishUnit {
  return {
    id: `unit-${stage}`,
    stage,
    title,
    skillIds,
    words: [...new Map(words.map((w) => [w.word, w])).values()],
    items: [],
    ...extra,
  };
}

/**
 * Words kept out of a letter stage although they start with its letter:
 * their first sound is not that letter's sound (chair/cheese/circle for C,
 * ship/shirt/shoe for S, three for T, write for W, one for O), so a same-sound
 * round would teach the wrong sound. They stay in the early stages and the
 * reviews, where no single letter is the target.
 */
const NOT_THIS_SOUND: Readonly<Record<string, readonly string[]>> = {
  c: ['chair', 'cheese', 'circle'],
  s: ['ship', 'shirt', 'shoe'],
  t: ['three'],
  w: ['write'],
  o: ['one'],
};

/** Every pictured single bank word for one letter (X: words containing x). */
export function bankWordsForLetter(letter: string): EnglishWord[] {
  const banned = new Set(NOT_THIS_SOUND[letter] ?? []);
  return ENGLISH_WORD_BANK.filter(
    (w) =>
      !w.word.includes(' ') &&
      w.picture !== null &&
      !banned.has(w.word) &&
      (letter === 'x' ? w.word.includes('x') : w.word.startsWith(letter)),
  );
}

/**
 * A letter stage's words: the book's key words first, then every pictured
 * single bank word starting with the letter, so the stage drills the whole
 * bank for its letter instead of only the key words.
 */
export function letterWords(letter: string, ...keyNames: readonly string[]): EnglishWord[] {
  const key = unitWords(...keyNames);
  const seen = new Set(key.map((w) => w.word));
  return [...key, ...bankWordsForLetter(letter).filter((w) => !seen.has(w.word))];
}

/** Same, for a recog or review stage covering several letters at once. */
export function blockWords(letters: string, ...keyNames: readonly string[]): EnglishWord[] {
  const key = unitWords(...keyNames);
  const seen = new Set(key.map((w) => w.word));
  const rest = letters
    .split('')
    .flatMap((letter) => bankWordsForLetter(letter))
    .filter((w) => {
      if (seen.has(w.word)) return false;
      seen.add(w.word);
      return true;
    });
  return [...key, ...rest];
}
