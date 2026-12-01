// same-initial-sound generator (expansion Phase 3B, pure): 6 pictures, tap
// every one that starts with the target sound — 1–3 correct, the exact set.
// CEC: the target letter is the unit's own title; the answers are the unit's
// words starting with it, the distractors are words from earlier stages
// (stage 8 reviews the whole alphabet, so its distractors come from the
// whole bank). Look reviews: the pool is the review unit's words plus the
// stage's phonics pools (initial key words for 17/24/31, short-vowel CVC
// words for 38/45/52); the target letter is drawn by rng among letters with
// 1–3 pool words. Only single words with pictures (R241: a phrase is never
// "the E word").
// Sound, not spelling, decides the distractors: hard 'c' and 'k' share /k/,
// so a 'k' word never distracts a 'c' target; 'circle' sounds like /s/, and
// 'chair'/'cheese' sound like /tʃ/ — so 'circle' never distracts an 's'
// target, and neither 'circle' nor 'chair' is ever a 'c' answer. The answers
// share the target letter AND its sound.
import { pick, randInt, shuffle, type Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { phonicsInitialPool, phonicsShortVowelPool } from '../../content/look/look-phonics';
import { ENGLISH_UNITS } from '../../content/units';
import type { EnglishItem, EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';
import { ALPHABET } from './item-shared';

const SINGLE_LETTER = /^[a-zA-Z]$/;

/** The sound a word starts with: 'ch' is /tʃ/, soft 'c' ('circle') is /s/. */
export function initialSoundOf(word: string): string {
  if (word.startsWith('ch')) return 'ch';
  if (word === 'circle') return 's';
  const first = word[0] as string;
  if (first === 'c' || first === 'k') return 'k';
  return first;
}

/** The sound a target letter stands for (hard 'c' is /k/). */
export const soundOfLetter = (letter: string): string =>
  letter === 'c' || letter === 'k' ? 'k' : letter;

type PicturedWord = EnglishWord & { picture: string };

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

interface SoundTarget {
  readonly letter: string;
  readonly sound: string;
  readonly answerPool: readonly PicturedWord[];
  readonly distractorPool: readonly PicturedWord[];
}

function cecTarget(unit: EnglishUnit, rng: Rng): SoundTarget {
  const letter = SINGLE_LETTER.test(unit.title)
    ? unit.title.toLowerCase()
    : pick(rng, ALPHABET.split(''));
  const sound = soundOfLetter(letter);
  return {
    letter,
    sound,
    answerPool: dedupe(unit.words).filter(
      (w) => w.word[0] === letter && initialSoundOf(w.word) === sound,
    ),
    // Stage 8 reviews everything, so its distractors come from the whole bank.
    distractorPool: unit.stage === 8 ? dedupe(unit.words) : earlierWords(unit),
  };
}

function lookTarget(unit: EnglishUnit, rng: Rng): SoundTarget {
  const pool = dedupe([
    ...unit.words,
    ...phonicsInitialPool(unit.stage),
    ...phonicsShortVowelPool(unit.stage),
  ]);
  const byLetter = new Map<string, PicturedWord[]>();
  for (const word of pool) {
    // A word whose sound is not its letter's sound ('circle') can never be
    // an answer — it only distracts for a different sound.
    if (initialSoundOf(word.word) !== soundOfLetter(word.word[0] as string)) continue;
    const list = byLetter.get(word.word[0] as string) ?? [];
    list.push(word);
    byLetter.set(word.word[0] as string, list);
  }
  const letters = [...byLetter.entries()]
    .filter(([, words]) => words.length >= 1 && words.length <= 3)
    .map(([letter]) => letter);
  if (letters.length === 0) {
    throw new Error(`same-initial-sound: no target letter for stage ${unit.stage}`);
  }
  const letter = pick(rng, letters);
  const sound = soundOfLetter(letter);
  return {
    letter,
    sound,
    answerPool: byLetter.get(letter) ?? [],
    distractorPool: pool,
  };
}

/**
 * Pick up to `count` words with no picture used twice (and none of
 * `usedPictures`): a picture grid must never show the same picture for two
 * different words. Returns fewer when the pool runs out of fresh pictures.
 */
function pickFreshPictures(
  rng: Rng,
  candidates: readonly PicturedWord[],
  count: number,
  usedPictures: Set<string>,
): PicturedWord[] {
  const out: PicturedWord[] = [];
  for (const word of shuffle(rng, candidates)) {
    if (out.length >= count) break;
    if (usedPictures.has(word.picture)) continue;
    usedPictures.add(word.picture);
    out.push(word);
  }
  return out;
}

export function initialSoundItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const target = skillId.startsWith('en-look-') ? lookTarget(unit, rng) : cecTarget(unit, rng);
  if (target.answerPool.length === 0) {
    throw new Error(
      `same-initial-sound: no answer word for '${target.letter}' in stage ${unit.stage}`,
    );
  }
  const answerCount = randInt(rng, 1, Math.min(3, target.answerPool.length));
  const usedPictures = new Set<string>();
  const answers = pickFreshPictures(rng, target.answerPool, answerCount, usedPictures);
  if (answers.length === 0) {
    throw new Error(
      `same-initial-sound: no answer word for '${target.letter}' in stage ${unit.stage}`,
    );
  }
  const answerWords = new Set(answers.map((w) => w.word));
  const distractors = pickFreshPictures(
    rng,
    target.distractorPool.filter(
      (w) => !answerWords.has(w.word) && initialSoundOf(w.word) !== target.sound,
    ),
    6 - answers.length,
    usedPictures,
  );
  if (distractors.length < 6 - answers.length) {
    throw new Error(
      `same-initial-sound: too few distractors for '${target.letter}' in stage ${unit.stage}`,
    );
  }
  const choices = shuffle(rng, [...answers, ...distractors]).map((w) => ({
    word: w.word,
    picture: w.picture,
  }));
  return {
    kind: 'same-initial-sound',
    skillId,
    source: 'own',
    sound: target.letter,
    choices,
    answers: answers.map((w) => w.word),
    // Two forms, by tier (the listenOnly precedent): tier 1 shows the
    // letter, tier 2–3 hides it and the child only hears it.
    ...(tier >= 2 ? { hearOnly: true } : {}),
  };
}
