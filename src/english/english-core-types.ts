// Core English Island vocabulary: letter blocks, topics, patterns, skill ids,
// book ids, item kinds and the word-picture pair every item shape shares.

/** Letter blocks of the 8 stages (stage 8 reviews A–Z, so it has no block of its own). */
export const ENGLISH_LETTER_BLOCKS = ['a-d', 'e-h', 'i-l', 'm-p', 'q-t', 'u-x', 'y-z'] as const;
export type EnglishLetterBlock = (typeof ENGLISH_LETTER_BLOCKS)[number];

/** The 19 word topics (numbers, emotions, fruit, nature, shapes, vegetables, routines). */
export const ENGLISH_TOPICS = [
  'animals',
  'colors',
  'family',
  'food',
  'body',
  'school',
  'toys',
  'clothes',
  'home',
  'weather',
  'actions',
  'transport',
  'numbers',
  'emotions',
  'fruit',
  'nature',
  'shapes',
  'vegetables',
  'routines',
] as const;
export type EnglishTopic = (typeof ENGLISH_TOPICS)[number];

/** The 7 sentence patterns; each owns ≥ 6 sentences of 3–6 words. */
export const ENGLISH_PATTERNS = [
  'this-is',
  'i-like',
  'i-have',
  'i-can',
  'i-see',
  'what-is',
  'my-favourite',
] as const;
export type EnglishPattern = (typeof ENGLISH_PATTERNS)[number];

/**
 * The `en-*` skill ids: 7 letter blocks × (letters + sounds + words), alphabet order,
 * 19 topics, 7 sentence patterns, the Look book and workbook ids. Append-only contracts.
 */
export type EnglishSkillId =
  | `en-letters-${EnglishLetterBlock}`
  | `en-sounds-${EnglishLetterBlock}`
  | `en-words-${EnglishLetterBlock}`
  | 'en-alphabet-order'
  | `en-topic-${EnglishTopic}`
  | `en-pattern-${EnglishPattern}`
  | 'en-trace-lower'
  | 'en-trace-upper'
  | 'en-initial-sound-match'
  | 'en-listen-sentence'
  | 'en-look-starter-numbers'
  | 'en-look-starter-colors'
  | 'en-look-starter-greetings'
  | 'en-look-starter-pattern'
  | `en-look-u${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12}-words`
  | `en-look-u${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12}-pattern`
  | `en-look-u${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12}-pattern-questions`
  | 'en-look-phonics-initial'
  | 'en-look-phonics-short-vowels'
  | 'en-look-trace'
  | 'en-look-initial-sound-match'
  | 'en-look-listen-sentence'
  | 'en-look-read-answer'
  | 'en-lwb-true-false'
  | 'en-lwb-picture-order'
  | 'en-lwb-spell'
  | 'en-lwb-sentence-match'
  | 'en-lwb-word-search'
  | 'en-lwb-sentence-builder'
  | 'en-lwb-place-sticker'
  | 'en-lwb-color-by-text'
  | 'en-lwb-case-pair'
  | 'en-lwb-value-check';

/** The English books: CEC (the island), Look 1, the LOOK workbook and the extra book. */
export type EnglishBookId = 'cec' | 'look' | 'look-wb' | 'look-ex';

export type EnglishItemKind =
  | 'listen-pick-picture'
  | 'match-pairs'
  | 'order-words'
  | 'fill-pattern'
  | 'letter-pick'
  | 'trace-letter'
  | 'listen-choose-sentence'
  | 'read-and-answer'
  | 'same-initial-sound'
  | 'true-false'
  | 'number-pictures'
  | 'word-search'
  | 'sentence-builder'
  | 'place-sticker'
  | 'color-by-text'
  | 'case-pair'
  | 'value-check';

/** `'own'`: our content in the repo. `'pack'`: the family-passphrase book pack. */
export type EnglishItemSource = 'own' | 'pack';

/** One word↔picture pair: `picture` is an emoji or an SVG data URI. */
export interface EnglishPictureChoice {
  readonly word: string;
  readonly picture: string;
}
