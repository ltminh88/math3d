// Shared checks for the sentence tables: which names a table picture can be
// called, and whether two words are read the same somewhere in the country.
// A wrong word must fail both: it names neither picture, and it never sounds
// like the right word in any region.
import { sameSoundGroup } from './same-sound';
import { splitSyllable } from './syllable';
import { rhymesReadAlike } from './viet-rhyme-groups';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS } from './words';
import { STAGE5_WORDS } from './words-stage5';
import { STAGE6_WORDS } from './words-stage6';
import { STAGE7_WORDS } from './words-stage7';
import { STAGE8_WORDS } from './words-stage8';
import { STAGE9_WORDS } from './words-stage9';
import { STAGE10_WORDS } from './words-stage10';
import { STAGE11_WORDS } from './words-stage11';
import { STAGE12_WORDS } from './words-stage12';

/** Every word of the tables of stages 1 to 12. */
export const TABLE_WORDS = [
  STAGE1_WORDS,
  STAGE2_WORDS,
  STAGE3_WORDS,
  STAGE4_WORDS,
  STAGE5_WORDS,
  STAGE6_WORDS,
  STAGE7_WORDS,
  STAGE8_WORDS,
  STAGE9_WORDS,
  STAGE10_WORDS,
  STAGE11_WORDS,
  STAGE12_WORDS,
].flat();

/** Every picture the word tables carry. */
export const TABLE_PICTURES = new Set(TABLE_WORDS.map((word) => word.picture).filter(Boolean));

/** Every name one picture can be called: its word and its alsoCalled names. */
export const PICTURE_NAMES = new Map<string, Set<string>>();
for (const word of TABLE_WORDS) {
  if (!word.picture) continue;
  const names = PICTURE_NAMES.get(word.picture) ?? new Set<string>();
  names.add(word.word);
  for (const name of word.alsoCalled ?? []) names.add(name);
  PICTURE_NAMES.set(word.picture, names);
}

/**
 * Whether two words are read the same somewhere in the country: first sounds
 * one sound in a region (l and n stay apart, as in the blocked table), rhymes
 * read the same in a region (`rhymesReadAlike`, i and y among them), and hỏi
 * and ngã are one tone in the south.
 */
export const readsAlike = (a: string, b: string): boolean => {
  const left = a.split(' ');
  const right = b.split(' ');
  if (left.length !== right.length) return false;
  return left.every((syllable, index) => {
    const one = splitSyllable(syllable);
    const two = splitSyllable(right[index] ?? '');
    if (!one || !two) return false;
    const initial =
      one.initial === two.initial ||
      (![one.initial, two.initial].includes('l') &&
        ![one.initial, two.initial].includes('n') &&
        (sameSoundGroup(one.initial)?.includes(two.initial) ?? false));
    const rhyme = one.rhyme === two.rhyme || rhymesReadAlike(one.rhyme, two.rhyme);
    const tone = one.tone === two.tone || [one.tone, two.tone].sort().join() === 'hoi,nga';
    return initial && rhyme && tone;
  });
};

/** Whether a word stands inside another word, syllable by syllable. */
export const isPartOf = (part: string, whole: string): boolean => {
  const piece = part.split(' ');
  const right = whole.split(' ');
  return right.some(
    (_, start) =>
      piece.length <= right.length - start &&
      piece.every((syllable, offset) => right[start + offset] === syllable),
  );
};
