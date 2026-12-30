// Rhyme groups for stages 5–8: which rhymes stand near each other as a wrong button, and
// which are read the same in one region and so never stand in a listening question or as
// the wrong button of a picture question. A near rhyme shares its final sound and changes
// the vowel inside one group (a ă â · o ô ơ · e ê · u ư), or keeps the vowel and changes
// the final sound (n/m, c/t/p, n/ng/nh, ai/ay/ây, ao/au/âu).

const VOWEL_GROUPS: readonly (readonly string[])[] = [
  ['a', 'ă', 'â'],
  ['o', 'ô', 'ơ'],
  ['e', 'ê'],
  ['u', 'ư'],
  ['i', 'y'],
];

/** The vowel group a rhyme belongs to, by its first vowel letter; i and y are one group. */
export function vowelGroupOf(rhyme: string): string {
  const vowel = [...rhyme].find((letter) => 'aăâeêioôơuưy'.includes(letter)) ?? '';
  const group = VOWEL_GROUPS.find((one) => one.includes(vowel));
  return group ? (group[0] as string) : vowel;
}

const FINALS = ['nh', 'ng', 'ch', 'n', 'm', 'c', 't', 'p'] as const;

/** A rhyme split into its vowel part and its final sound ('' when it ends in a vowel). */
export function rhymeParts(rhyme: string): { vowel: string; final: string } {
  const final = FINALS.find((one) => rhyme.endsWith(one) && rhyme.length > one.length) ?? '';
  return { vowel: final ? rhyme.slice(0, -final.length) : rhyme, final };
}

const FINAL_GROUPS: readonly (readonly string[])[] = [
  ['n', 'm'],
  ['c', 't', 'p'],
  ['n', 'ng', 'nh'],
];

import { CONFUSABLE_RHYMES } from './same-sound';

const DIPHTHONG_GROUPS: readonly (readonly string[])[] = [
  ['ai', 'ay', 'ây'],
  ['ao', 'au', 'âu'],
  ['oi', 'ôi', 'ơi'],
  ['ui', 'ưi'],
  ['eo', 'êu'],
  ['iu', 'ưu'],
  ['oa', 'oe'],
  ['iêu', 'êu', 'iu', 'ươu'],
  ['uôi', 'ôi', 'ui', 'ươi'],
  ['ươi', 'ơi', 'ưi', 'uôi'],
  ['ươu', 'ưu'],
];

/** Two rhymes stand near: one is a fair wrong button for the other. */
export function nearRhymes(a: string, b: string): boolean {
  if (a === b) return false;
  if (DIPHTHONG_GROUPS.some((group) => group.includes(a) && group.includes(b))) return true;
  if (CONFUSABLE_RHYMES.some((group) => group.includes(a) && group.includes(b))) return true;
  const left = rhymeParts(a);
  const right = rhymeParts(b);
  if (left.final === right.final && left.final !== '')
    return vowelGroupOf(a) === vowelGroupOf(b) && left.vowel !== right.vowel;
  if (left.vowel === right.vowel && left.final !== right.final)
    return FINAL_GROUPS.some((group) => group.includes(left.final) && group.includes(right.final));
  return false;
}

/** Rhymes read the same in one region: never together where the child must go by ear, and
 * never the wrong button of a picture question. Spelling questions may use them. */
export const RHYME_SAME_SOUND: readonly (readonly string[])[] = [
  ['an', 'ang'],
  ['ăn', 'ăng', 'anh'],
  ['ân', 'âng'],
  ['un', 'ung'],
  ['ưn', 'ưng'],
  ['in', 'inh'],
  ['ên', 'ênh'],
  ['at', 'ac'],
  ['ăt', 'ăc', 'ach'],
  ['ât', 'âc'],
  ['ut', 'uc'],
  ['ưt', 'ưc'],
  ['it', 'ich'],
  ['êt', 'êch'],
  ['iu', 'ưu'],
  ['i', 'y'],
  ['ôm', 'ơm'],
  ['ôp', 'ơp'],
  ['iên', 'iêng'],
  ['uôn', 'uông'],
  ['ươn', 'ương'],
  ['iêt', 'iêc'],
  ['uôt', 'uôc'],
  ['ươt', 'ươc'],
  ['iêm', 'im'],
  ['iêp', 'ip'],
  ['iêu', 'yêu', 'iu', 'ươu', 'ưu'],
  ['uôm', 'um'],
  ['uôi', 'ui'],
  ['ươm', 'ưm'],
  ['ươp', 'ưp'],
  ['ươi', 'ưi'],
];

export const rhymesReadAlike = (a: string, b: string): boolean =>
  a !== b && RHYME_SAME_SOUND.some((group) => group.includes(a) && group.includes(b));
