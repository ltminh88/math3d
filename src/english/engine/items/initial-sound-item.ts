// same-initial-sound generator (expansion Phase 3B, pure): 6 pictures, tap
// every one that starts with the target sound — 1–3 correct, the exact set.
// CEC: the target letter is the unit's own title when it has answer words;
// a recog/review unit (multi-word title) draws among the letters that do,
// never a random alphabet letter (R271: the random draw threw "no answer
// word" for 20–22/26 letters and broke the run). The letter 'x' is never a
// target (R271); the X unit drills 'u'/'v' from its own words instead.
// Look reviews: the pool is the review unit's words plus the stage's phonics
// pools (initial key words for 17/24/31, short-vowel CVC words for 38/45/52);
// the target letter is drawn by rng among letters with 1–3 pool words AND
// enough distractors — when none has enough, the whole Look bank fills the
// distractor pool. Only single words with pictures (R241: a phrase is never
// "the E word").
// Sound, not spelling, decides the answers and the distractors: hard 'c'
// and 'k' share /k/, 'qu' is /kw/ (a 'q' answer, never a 'c'/'k'
// distractor), soft 'c' ('circle') is /s/, 'ch'/'sh'/'th'/'ph'/'wh'/'kn'/'wr'
// are their own sounds — so 'circle' is never a 'c' answer and 'chair' never
// distracts for 'c' (R271). A word starting with the target letter never
// distracts for it, whatever its sound. A vowel target only takes words with
// a SHORT vowel (R272: eat/ear/eight, ice/island, owl/ocean are never
// answers — R304 moves the 'i' key word itself from 'ice' to 'insect').
// At most one human picture per grid, and the person list comes from
// the data (family topic + bank/phonics words whose picture is a person —
// R272: the hand list missed mother, father, queen, king, astronaut, pirate,
// nurse, pilot, princess). Tier 2–3 shows the letter too until Phase 4 audio
// brings phonics sound clips (R271: the letter-name clips teach the wrong
// sound, so hearOnly stays off). R304 switches it on: at tier 2–3 the
// letter stays hidden and the child only hears the phonics key word for
// the sound (the "🔊 Nghe" button reads the key word, never the letter
// name) — but only when that word has a clip; a letter without a clip
// never makes a hearOnly item.
import { type Rng, randInt, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { englishClipUrl } from '../../content/audio-map';
import { englishClipUrlLook } from '../../content/look/audio-map-look';
import { keyWordForLetter } from '../../content/look/look-phonics';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { isHumanWord } from './initial-sound-people';
import { isAnswerWord, isDistractorWord, isSpelledLikeDistractor } from './initial-sound-rules';
import { cecTarget, lookTarget, type PicturedWord } from './initial-sound-target';

export { isHumanWord } from './initial-sound-people';
export {
  initialSoundOf,
  isAnswerWord,
  isDistractorWord,
  soundOfLetter,
} from './initial-sound-rules';

/**
 * Pick up to `count` words with no picture used twice (and none of
 * `usedPictures`): a picture grid must never show the same picture for two
 * different words. `skip` drops a word before it is picked (the human cap).
 * Returns fewer when the pool runs out of fresh pictures.
 */
function pickFreshPictures(
  rng: Rng,
  candidates: readonly PicturedWord[],
  count: number,
  usedPictures: Set<string>,
  skip?: (word: PicturedWord) => boolean,
): PicturedWord[] {
  const out: PicturedWord[] = [];
  for (const word of shuffle(rng, candidates)) {
    if (out.length >= count) break;
    if (usedPictures.has(word.picture)) continue;
    if (skip?.(word)) continue;
    usedPictures.add(word.picture);
    out.push(word);
  }
  return out;
}

/** Options for `initialSoundItem` (tests only): override the clip check. */
export interface InitialSoundItemOptions {
  /** Whether `keyWord` has a playable clip (default: the book's audio map). */
  readonly hasClip?: (keyWord: string) => boolean;
}

export function initialSoundItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  options?: InitialSoundItemOptions,
): EnglishItem {
  const target = skillId.startsWith('en-look-') ? lookTarget(unit, rng) : cecTarget(unit, rng);
  if (target.answerPool.length === 0) {
    throw new Error(
      `same-initial-sound: no answer word for '${target.letter}' in stage ${unit.stage}`,
    );
  }
  // R304: tier 2–3 hides the letter and the child only hears the phonics
  // key word — but only when that word has a clip in the book's audio
  // map; 'x' never gets a hearOnly round ('x-ray' starts with /eks/).
  // When the key word is the unit's only answer word (the X unit drills
  // 'u' with just 'umbrella'), hearOnly cannot be built without it, so
  // the round falls back to the shown-letter form instead of throwing.
  const keyWord = keyWordForLetter(target.letter);
  const hasClip =
    options?.hasClip ??
    ((word: string) =>
      skillId.startsWith('en-look-')
        ? englishClipUrlLook(word) !== null
        : englishClipUrl(word) !== null);
  const hearOnly =
    tier >= 2 &&
    target.letter !== 'x' &&
    keyWord !== undefined &&
    hasClip(keyWord) &&
    target.answerPool.some((w) => w.word !== keyWord && isAnswerWord(w.word, target.letter));
  const answerCount = randInt(rng, 1, Math.min(3, target.answerPool.length));
  const usedPictures = new Set<string>();
  // At most one human picture in the whole grid (R271): the first human word
  // takes the slot, later ones are skipped in answers and distractors alike.
  let humanPicked = false;
  const skipHuman = (w: PicturedWord): boolean => {
    if (!isHumanWord(w.word)) return false;
    if (humanPicked) return true;
    humanPicked = true;
    return false;
  };
  // R304: a hearOnly grid never shows the key word itself — hearing it and
  // then tapping it would test nothing. Non-hearOnly grids keep it.
  const skip = (w: PicturedWord): boolean => {
    if (hearOnly && w.word === keyWord) return true;
    return skipHuman(w);
  };
  const answers = pickFreshPictures(
    rng,
    target.answerPool,
    answerCount,
    usedPictures,
    (w) => !isAnswerWord(w.word, target.letter) || skip(w),
  );
  if (answers.length === 0) {
    throw new Error(
      `same-initial-sound: no answer word for '${target.letter}' in stage ${unit.stage}`,
    );
  }
  const answerWords = new Set(answers.map((w) => w.word));
  const distractors = pickFreshPictures(
    rng,
    target.distractorPool.filter(
      (w) =>
        !answerWords.has(w.word) && isSpelledLikeDistractor(w.word, target.letter, target.sound),
    ),
    6 - answers.length,
    usedPictures,
    (w) => !isDistractorWord(w.word, target.letter, target.sound) || skip(w),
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
    // R304: tier 2–3 is hear-only when the key word has a clip — the
    // "🔊 Nghe" button reads the key word (see speakTextFor), never the
    // letter name. Tier 1 and clip-less letters show the letter instead.
    ...(hearOnly ? { hearOnly: true } : {}),
  };
}
