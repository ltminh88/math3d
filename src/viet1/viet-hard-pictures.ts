import { HARD_TO_NAME_9_12 } from './hard-to-name-9-12';

// Pictures a child only recognises once the word is already given: an old man for "già",
// mountains for "hồ", letters for "chữ", headphones for "nghe", a burst for "nổ", a crown
// for "vua", a worker for "thợ", a thinking face for "nghĩ", a cricket for "dế", a shell
// for "sò", a school bag for "cặp". They stand only where the word is given (read the
// word, listen, match a word, true or false, fix the spelling), never where the child must
// name the picture alone.
export const HARD_PICTURE_WORDS: ReadonlySet<string> = new Set([
  'già',
  'hồ',
  'chữ',
  'nghe',
  'nổ',
  'vua',
  'thợ',
  'nghĩ',
  'dế',
  'sò',
  'cặp',
]);

export const nameableAlone = (word: string): boolean =>
  !HARD_PICTURE_WORDS.has(word) && !HARD_TO_NAME_9_12.has(word);
