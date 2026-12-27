// Sound rules for the same-initial-sound generator (see initial-sound-item.ts
// for the full spec): which sound a word starts with, and which words may
// answer or distract for a target letter. Pure, no data imports.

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

/**
 * Words that begin like another letter than the one they are written with, so they are no answer
 * for the one and no wrong picture beside the other: "onion" begins like "umbrella", "uniform"
 * like "yellow", and "arm" like the "octopus" of the American voice that reads them. "Eat" and
 * "ear" stand with "insect": a Vietnamese ear makes no difference between the two.
 */
const HEARD_AS: Readonly<Record<string, string>> = {
  arm: 'o',
  artist: 'o',
  cinema: 's',
  ear: 'i',
  eat: 'i',
  eleven: 'i',
  eraser: 'i',
  one: 'w',
  onion: 'u',
  oven: 'u',
  unicorn: 'y',
  unicycle: 'y',
  uniform: 'y',
};

/** The sound a word starts with (lowercase): the letter's own sound, or the digraph/special sound. */
export const initialSoundOf = (word: string): string =>
  HEARD_AS[word.toLowerCase()] ?? spelledSoundOf(word);

/** The sound its first letters promise. */
function spelledSoundOf(word: string): string {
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
  'iron',
  'uniform',
  'unicycle',
  'oven',
]);

/**
 * Whether `word` may be an answer for target letter `letter` (lowercase):
 * spelled with the letter (raw compare, so 'TV' is never a 't' answer),
 * sounding like it, never a digraph start — except 'qu' for 'q', where every
 * 'q' word starts with 'qu' — never a long vowel, never 'x' (R271).
 */
export const isAnswerWord = (word: string, letter: string): boolean =>
  isSpelledLikeAnswer(word, letter) && initialSoundOf(word) === soundOfLetter(letter);

/**
 * An answer by its letters, whatever the ear says. A question is drawn from these words and passes
 * over those that are not heard so: one that holds none of them stays the question it was.
 */
export function isSpelledLikeAnswer(word: string, letter: string): boolean {
  if (letter === 'x') return false;
  if (word[0] !== letter) return false;
  if (LONG_VOWEL_ANSWERS.has(word.toLowerCase())) return false;
  const digraph = DIGRAPH_SOUND[word.toLowerCase().slice(0, 2)];
  if (digraph && !(digraph === 'kw' && letter === 'q')) return false;
  return spelledSoundOf(word) === soundOfLetter(letter);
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
  if (!isSpelledLikeDistractor(word, letter, sound)) return false;
  const beginsWithEks = word.toLowerCase() === 'x-ray';
  return initialSoundOf(word) !== sound && !(beginsWithEks && sound === 'e');
}

/** A wrong picture by its letters, whatever the ear says: see `isSpelledLikeAnswer`. */
export function isSpelledLikeDistractor(word: string, letter: string, sound: string): boolean {
  if (word.toLowerCase()[0] === letter) return false;
  const conflicts = CONFLICT_SOUNDS[sound] ?? [sound];
  return !conflicts.includes(spelledSoundOf(word));
}
