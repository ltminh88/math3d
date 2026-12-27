// Target choice for the same-initial-sound generator (see
// initial-sound-item.ts for the full spec): the letter, its sound, and the
// answer/distractor pools, for a CEC unit and for a Look review.
import { pick, type Rng } from '../../../learning/seeded-rng';
import { phonicsInitialPool, phonicsShortVowelPool } from '../../content/look/look-phonics';
import { LOOK_WORD_BANK } from '../../content/look/look-units';
import { ENGLISH_UNITS } from '../../content/units';
import type { EnglishUnit, EnglishWord } from '../../english-types';
import {
  isAnswerWord,
  isDistractorWord,
  isSpelledLikeAnswer,
  soundOfLetter,
} from './initial-sound-rules';

const SINGLE_LETTER = /^[a-zA-Z]$/;

export type PicturedWord = EnglishWord & { picture: string };

const isUsable = (word: EnglishWord): word is PicturedWord =>
  !word.word.includes(' ') && word.picture !== null;

const dedupe = (words: readonly EnglishWord[]): PicturedWord[] => {
  const seen = new Set<string>();
  const out: PicturedWord[] = [];
  for (const word of words) {
    if (isUsable(word) && !seen.has(word.word)) {
      seen.add(word.word);
      out.push(word);
    }
  }
  return out;
};

/** Words from stages before `unit` (stage 8 and the block reviews excluded: the first holds the whole alphabet, the second only repeats its block). */
function earlierWords(unit: EnglishUnit): PicturedWord[] {
  const out: EnglishWord[] = [];
  for (const other of ENGLISH_UNITS) {
    if (other.stage >= unit.stage || other.stage === 8 || other.kind === 'review') continue;
    out.push(...other.words);
  }
  return dedupe(out);
}

export interface SoundTarget {
  readonly letter: string;
  readonly sound: string;
  /** Spelled like answers; at least one of them is heard as one too. */
  readonly answerPool: readonly PicturedWord[];
  readonly distractorPool: readonly PicturedWord[];
}

export function cecTarget(unit: EnglishUnit, rng: Rng): SoundTarget {
  const words = dedupe(unit.words);
  // Letters with at least one answer word in this unit (never 'x'): the
  // unit's own letter when it qualifies, else a draw among the letters that
  // do — a recog unit (E–H, W–Z) has four, the X unit drills 'u'/'v'.
  // Only the letters this stage's sound skills cover: the X stage now also
  // holds x-containing words (box, taxi), whose first letters are outside
  // u–x and must not become the target sound there.
  const covered = new Set<string>();
  for (const skillId of unit.skillIds) {
    const match = /^en-sounds-([a-z])-([a-z])$/.exec(skillId);
    if (!match) continue;
    for (let c = (match[1] as string).charCodeAt(0); c <= (match[2] as string).charCodeAt(0); c++) {
      covered.add(String.fromCharCode(c));
    }
  }
  const answerable = [...new Set(words.map((w) => (w.word[0] ?? '').toLowerCase()))].filter(
    (letter) =>
      (covered.size === 0 || covered.has(letter)) &&
      letter !== 'x' &&
      SINGLE_LETTER.test(letter) &&
      words.some((w) => isAnswerWord(w.word, letter)),
  );
  if (answerable.length === 0) {
    throw new Error(`same-initial-sound: no answer word in stage ${unit.stage}`);
  }
  const letter =
    SINGLE_LETTER.test(unit.title) && answerable.includes(unit.title.toLowerCase())
      ? unit.title.toLowerCase()
      : pick(rng, answerable);
  const sound = soundOfLetter(letter);
  return {
    letter,
    sound,
    answerPool: words.filter((w) => isSpelledLikeAnswer(w.word, letter)),
    // Stage 8 reviews everything, so its distractors come from the whole bank.
    distractorPool: unit.stage === 8 ? words : earlierWords(unit),
  };
}

export function lookTarget(unit: EnglishUnit, rng: Rng): SoundTarget {
  const pool = dedupe([
    ...unit.words,
    ...phonicsInitialPool(unit.stage),
    ...phonicsShortVowelPool(unit.stage),
  ]);
  const byLetter = new Map<string, PicturedWord[]>();
  for (const word of pool) {
    const letter = (word.word[0] as string).toLowerCase();
    if (!isSpelledLikeAnswer(word.word, letter)) continue;
    const list = byLetter.get(letter) ?? [];
    list.push(word);
    byLetter.set(letter, list);
  }
  const candidates = [...byLetter.entries()].filter(
    ([letter, words]) =>
      letter !== 'x' && words.length <= 3 && words.some((w) => isAnswerWord(w.word, letter)),
  );
  if (candidates.length === 0) {
    throw new Error(`same-initial-sound: no target letter for stage ${unit.stage}`);
  }
  // A letter qualifies when the pool holds enough distractors for it (5 = the
  // most a 1-answer item needs); when none does, the whole bank fills the gap.
  const distractorCount = (letter: string, answers: readonly PicturedWord[]): number => {
    const sound = soundOfLetter(letter);
    return pool.filter((w) => !answers.includes(w) && isDistractorWord(w.word, letter, sound))
      .length;
  };
  const roomy = candidates.filter(([letter, words]) => distractorCount(letter, words) >= 5);
  const picked = pick(rng, roomy.length > 0 ? roomy : candidates);
  const letter = picked[0] as string;
  const sound = soundOfLetter(letter);
  return {
    letter,
    sound,
    answerPool: byLetter.get(letter) ?? [],
    distractorPool: roomy.length > 0 ? pool : [...pool, ...dedupe(LOOK_WORD_BANK)],
  };
}
