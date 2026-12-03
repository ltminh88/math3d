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
import { pick, type Rng, randInt, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { englishClipUrl } from '../../content/audio-map';
import { englishClipUrlLook } from '../../content/look/audio-map-look';
import {
  keyWordForLetter,
  LOOK_PHONICS_INITIAL,
  LOOK_PHONICS_SHORT_VOWELS,
  phonicsInitialPool,
  phonicsShortVowelPool,
} from '../../content/look/look-phonics';
import { LOOK_WORD_BANK } from '../../content/look/look-units';
import { ENGLISH_TOPIC_WORDS } from '../../content/topics';
import { ENGLISH_UNITS } from '../../content/units';
import { ENGLISH_WORD_BANK } from '../../content/word-bank';
import type { EnglishItem, EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';

const SINGLE_LETTER = /^[a-zA-Z]$/;

/** Two-letter onsets whose sound is not their first letter's sound. */
const DIGRAPH_SOUND: Readonly<Record<string, string>> = {
  ch: 'ch',
  sh: 'sh',
  th: 'th',
  ph: 'f',
  wh: 'w',
  kn: 'n',
  wr: 'r',
  qu: 'kw',
};

/** Words whose first sound is not the short sound of their first letter. */
const SPECIAL_SOUND: Readonly<Record<string, string>> = {
  circle: 's',
  eye: 'ai',
  xylophone: 'z',
};

/** The sound a word starts with (lowercase): the letter's own sound, or the digraph/special sound. */
export function initialSoundOf(word: string): string {
  const lower = word.toLowerCase();
  const special = SPECIAL_SOUND[lower];
  if (special) return special;
  const digraph = DIGRAPH_SOUND[lower.slice(0, 2)];
  if (digraph) return digraph;
  const first = lower[0] as string;
  if (first === 'c' || first === 'k') return 'k';
  return first;
}

/** The sound a target letter stands for (hard 'c' is /k/, 'q' is /kw/). */
export const soundOfLetter = (letter: string): string => {
  const lower = letter.toLowerCase();
  if (lower === 'c' || lower === 'k') return 'k';
  if (lower === 'q') return 'kw';
  return lower;
};

/** Words never an answer: a long (non-short) vowel opens the word (R271: arm/aunt/artist/unicorn/eye/xylophone; R272 adds eat/ear/eight, ice/island, owl/ocean — a vowel target only takes short-vowel words; R304 moves the 'i' key word itself to 'insect', so 'ice' stays here only as a never-answer word). */
const LONG_VOWEL_ANSWERS = new Set([
  'arm',
  'aunt',
  'artist',
  'unicorn',
  'eye',
  'xylophone',
  'eat',
  'ear',
  'eight',
  'ice',
  'island',
  'owl',
  'ocean',
]);

/**
 * Whether `word` may be an answer for target letter `letter` (lowercase):
 * spelled with the letter (raw compare, so 'TV' is never a 't' answer),
 * sounding like it, never a digraph start — except 'qu' for 'q', where every
 * 'q' word starts with 'qu' — never a long vowel, never 'x' (R271).
 */
export function isAnswerWord(word: string, letter: string): boolean {
  if (letter === 'x') return false;
  if (word[0] !== letter) return false;
  if (LONG_VOWEL_ANSWERS.has(word.toLowerCase())) return false;
  const digraph = DIGRAPH_SOUND[word.toLowerCase().slice(0, 2)];
  if (digraph && !(digraph === 'kw' && letter === 'q')) return false;
  return initialSoundOf(word) === soundOfLetter(letter);
}

/** Sounds that confuse a target sound (a 'qu' word sounds near-'k' to a child). */
const CONFLICT_SOUNDS: Readonly<Record<string, readonly string[]>> = {
  k: ['k', 'kw'],
};

/**
 * Whether `word` may distract a `letter` target with sound `sound`: never
 * the target's own letter (chair/circle for 'c'), never its sound or a
 * confusing one ('qu' for 'k', 'write' for 'r' — R271).
 */
export function isDistractorWord(word: string, letter: string, sound: string): boolean {
  if (word.toLowerCase()[0] === letter) return false;
  const conflicts = CONFLICT_SOUNDS[sound] ?? [sound];
  return !conflicts.includes(initialSoundOf(word));
}

/**
 * First code points of person pictures: a role emoji (🧑‍🚀, 👩‍🏫) starts with
 * its person base, so the base alone identifies the picture. 'run'/'walk'
 * are person actions (🏃/🚶), not objects.
 */
const PERSON_PICTURE_BASES = new Set([
  '👨',
  '👩',
  '👦',
  '👧',
  '👵',
  '👴',
  '👶',
  '🧒',
  '🧑',
  '👱',
  '👸',
  '🥷',
  '🧚',
  '🦸',
  '🧙',
  '🏃',
  '🚶',
  // R273: 👷 (worker) is a person too — its picture is a single code point,
  // not a ZWJ role, so the base list is the only place it can be caught.
  '👷',
]);

/** Whether a bank picture shows a person (an SVG drawing cannot tell — false). */
const isPersonPicture = (picture: string): boolean => {
  if (picture.startsWith('data:')) return false;
  const first = [...picture][0];
  return first !== undefined && PERSON_PICTURE_BASES.has(first);
};

/**
 * Words whose picture is a person (R272: derived from the data, not listed
 * by hand — the family topic, plus every bank/phonics word whose picture is
 * a person emoji). A grid shows at most one human figure (R271), so the set
 * must cover every person word that can appear in a grid: the hand list
 * missed mother, father, queen, king, astronaut, pirate, nurse, pilot,
 * princess, so the derivation is the fix, not a longer list.
 */
const HUMAN_WORDS: ReadonlySet<string> = new Set([
  ...ENGLISH_TOPIC_WORDS.family,
  ...ENGLISH_WORD_BANK.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map((w) =>
    w.word.toLowerCase(),
  ),
  ...LOOK_WORD_BANK.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map((w) =>
    w.word.toLowerCase(),
  ),
  ...LOOK_PHONICS_INITIAL.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map((w) =>
    w.word.toLowerCase(),
  ),
  ...LOOK_PHONICS_SHORT_VOWELS.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map(
    (w) => w.word.toLowerCase(),
  ),
  // Person words whose picture is an object, so the picture cannot tell:
  // king (a crown 👑), pirate (a flag 🏴‍☠️), nurse + princess (SVG drawings),
  // vet (a stethoscope 🩺), driver (a car 🚗). Listed here with their bank
  // pictures noted — everything else comes from the data above.
  'king',
  'pirate',
  'nurse',
  'princess',
  'vet',
  'driver',
]);

/** Whether a word's picture is a person (see HUMAN_WORDS). */
export function isHumanWord(word: string): boolean {
  return HUMAN_WORDS.has(word.toLowerCase());
}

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
  const words = dedupe(unit.words);
  // Letters with at least one answer word in this unit (never 'x'): the
  // unit's own letter when it qualifies, else a draw among the letters that
  // do — a recog unit (E–H, W–Z) has four, the X unit drills 'u'/'v'.
  const answerable = [...new Set(words.map((w) => (w.word[0] ?? '').toLowerCase()))].filter(
    (letter) =>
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
    answerPool: words.filter((w) => isAnswerWord(w.word, letter)),
    // Stage 8 reviews everything, so its distractors come from the whole bank.
    distractorPool: unit.stage === 8 ? words : earlierWords(unit),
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
    const letter = (word.word[0] as string).toLowerCase();
    if (!isAnswerWord(word.word, letter)) continue;
    const list = byLetter.get(letter) ?? [];
    list.push(word);
    byLetter.set(letter, list);
  }
  const candidates = [...byLetter.entries()].filter(
    ([letter, words]) => letter !== 'x' && words.length >= 1 && words.length <= 3,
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
    target.answerPool.some((w) => w.word !== keyWord);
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
  const answers = pickFreshPictures(rng, target.answerPool, answerCount, usedPictures, skip);
  if (answers.length === 0) {
    throw new Error(
      `same-initial-sound: no answer word for '${target.letter}' in stage ${unit.stage}`,
    );
  }
  const answerWords = new Set(answers.map((w) => w.word));
  const distractors = pickFreshPictures(
    rng,
    target.distractorPool.filter(
      (w) => !answerWords.has(w.word) && isDistractorWord(w.word, target.letter, target.sound),
    ),
    6 - answers.length,
    usedPictures,
    skip,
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
