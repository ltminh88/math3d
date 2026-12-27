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

/**
 * Words whose first sound is not the short sound of their first letter. Where that sound is the
 * one of another letter it is named, so the word is no wrong picture beside that letter either:
 * "onion" begins like "umbrella", "uniform" like "yellow", and "arm" like the "octopus" of the
 * American voice that reads them. "Eat" and "ear" stand with "insect": a Vietnamese ear makes no
 * difference between the two.
 */
const SPECIAL_SOUND: Readonly<Record<string, string>> = {
  arm: 'o',
  artist: 'o',
  cinema: 's',
  circle: 's',
  ear: 'i',
  eat: 'i',
  eleven: 'i',
  eraser: 'i',
  eye: 'ai',
  one: 'w',
  onion: 'u',
  oven: 'u',
  unicorn: 'y',
  unicycle: 'y',
  uniform: 'y',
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
export function isAnswerWord(word: string, letter: string): boolean {
  if (letter === 'x') return false;
  if (word[0] !== letter) return false;
  if (LONG_VOWEL_ANSWERS.has(word.toLowerCase())) return false;
  const digraph = DIGRAPH_SOUND[word.toLowerCase().slice(0, 2)];
  if (digraph && !(digraph === 'kw' && letter === 'q')) return false;
  return initialSoundOf(word) === soundOfLetter(letter);
}

/** Sounds that confuse a target sound (a 'qu' word sounds near-'k' to a child, "x-ray" begins /eks/). */
const CONFLICT_SOUNDS: Readonly<Record<string, readonly string[]>> = {
  e: ['e', 'x'],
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
