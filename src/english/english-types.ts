// Shared English Island types (Phase 0): the nine item kinds, the 52 skill ids,
// the word/unit/topic/pattern shapes 2A fills in, and the book-pack shape.
// Pure logic: no DOM, no `three`. English words are never translated — they travel
// as plain strings (`lang="en" translate="no"` at the UI layer, never through `t()`).

import type { SentenceBuilderItem, WordSearchItem } from './english-workbook-item-types';

export type {
  SentenceBuilderItem,
  WordSearchItem,
  WordSearchWord,
} from './english-workbook-item-types';

/** Letter blocks of the 8 stages (stage 8 reviews A–Z, so it has no block of its own). */
export const ENGLISH_LETTER_BLOCKS = ['a-d', 'e-h', 'i-l', 'm-p', 'q-t', 'u-x', 'y-z'] as const;
export type EnglishLetterBlock = (typeof ENGLISH_LETTER_BLOCKS)[number];

/** The 19 word topics (2A owns the sets; 1B-units adds numbers, emotions, fruit, nature; R219 adds shapes, vegetables, routines). */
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

/** The 7 sentence patterns (2A owns the sentences: ≥ 6 own 3–6-word sentences each). */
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
 * The 52 `en-*` skill ids: 7 letter blocks × (letters + sounds + words),
 * alphabet order, 19 topics, 7 sentence patterns — plus the 46 `en-look-*`
 * ids of the Look book (two-modes Phase 1 pins them here; Phase 4 fills
 * the content and registers the entries — they must not surface early;
 * 2B adds the Starter pattern skill + the 12 question-form pattern skills).
 * Expansion Phase 0 appends the four new-kind skills per book (3A/3B own
 * the content and the stage maps; the ids are contracts only, until then).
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
  | 'en-lwb-sentence-builder';

/** The English books: CEC (the island), Look 1 (two-modes) and the LOOK workbook. */
export type EnglishBookId = 'cec' | 'look' | 'look-wb';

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
  | 'sentence-builder';

/** `'own'`: our content in the repo. `'pack'`: the family-passphrase book pack. */
export type EnglishItemSource = 'own' | 'pack';

/** One word↔picture pair: `picture` is an emoji or an SVG data URI. */
export interface EnglishPictureChoice {
  readonly word: string;
  readonly picture: string;
}

/** Hear the word, tap its picture. `choices` includes the `word` (the answer). */
export interface ListenPickPictureItem {
  readonly kind: 'listen-pick-picture';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly word: string;
  readonly choices: readonly EnglishPictureChoice[];
  /**
   * Tier 3: the child only listens (no word text shown). 1B has no speech yet (3B),
   * so the widget still shows the word until then — the flag is set, the UI is not.
   */
  readonly listenOnly?: boolean;
}

/** Tap each word, then its picture. */
export interface MatchPairsItem {
  readonly kind: 'match-pairs';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly pairs: readonly EnglishPictureChoice[];
}

/**
 * Tap the word tiles into the one correct order (`words` is that order).
 * `question` is the displayed question when the sentence answers one
 * (what-is: "What is this?" while the child orders "It is a cat").
 */
export interface OrderWordsItem {
  readonly kind: 'order-words';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly words: readonly string[];
  readonly question?: string;
  /** Spelling (`en-lwb-spell`): the word's picture; `words` are then its lower-case letters. */
  readonly picture?: string;
  /** Spelling: extra letter tiles that belong in no slot. */
  readonly extraTiles?: readonly string[];
}

/**
 * One blank in the sentence, 2–4 options; `options` includes the blank's word.
 * `question` is the displayed question when the sentence answers one
 * (what-is: "What is this?" while the child fills "It is a ___").
 */
export interface FillPatternItem {
  readonly kind: 'fill-pattern';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly sentence: readonly string[];
  readonly blankIndex: number;
  readonly options: readonly string[];
  readonly question?: string;
  /** Picture fill: the prompt picture that shows the answer; absent on a plain fill. */
  readonly picture?: string;
}

/** Pick the letter for the cue (`prompt` is the English word or sound label). */
export interface LetterPickItem {
  readonly kind: 'letter-pick';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly answer: string;
  /**
   * R146: the word's picture, shown instead of the word until the answer is
   * known. Own items carry the bank picture; pack items carry their own (the
   * widget falls back to the bank lookup, then to a generic picture).
   */
  readonly picture?: string | null;
}

export type EnglishItem =
  | ListenPickPictureItem
  | MatchPairsItem
  | OrderWordsItem
  | FillPatternItem
  | LetterPickItem
  | TraceLetterItem
  | ListenChooseSentenceItem
  | ReadAndAnswerItem
  | SameInitialSoundItem
  | TrueFalseItem
  | NumberPicturesItem
  | WordSearchItem
  | SentenceBuilderItem;

/**
 * Trace the letter along its dots (3A owns the generator and the pad widget).
 * `letter` is one letter; `case` says which form the child traces.
 */
export interface TraceLetterItem {
  readonly kind: 'trace-letter';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly letter: string;
  readonly case: 'lower' | 'upper';
}

/** Hear the sentence, tap the matching line (3B owns the generator + widget). */
export interface ListenChooseSentenceItem {
  readonly kind: 'listen-choose-sentence';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly sentence: string;
  readonly choices: readonly string[];
}

/**
 * Read the short text, answer its question (3B owns the generator + widget).
 * `text` is the passage, one line per entry — the widget gives each line its
 * own speaker button, so the whole passage is never read at once.
 */
export interface ReadAndAnswerItem {
  readonly kind: 'read-and-answer';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly text: readonly string[];
  readonly question: string;
  readonly choices: readonly string[];
  readonly answer: string;
}

/**
 * Tap every picture whose word starts with `sound` (3B owns the generator +
 * widget). `choices` is 6 pictures; `answers` is the 1–3 words among them
 * that start with the sound. `hearOnly` is the harder form (tier 2–3): the
 * letter stays hidden and the child only hears it — the listenOnly
 * precedent (tier 3 listen-pick-picture). Absent means the letter shows.
 */
export interface SameInitialSoundItem {
  readonly kind: 'same-initial-sound';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly sound: string;
  readonly choices: readonly EnglishPictureChoice[];
  readonly answers: readonly string[];
  readonly hearOnly?: boolean;
}

/**
 * Look at the 1–4 pictures, read (or hear) the sentence, tap ✓ or ✗.
 * One picture: the sentence is about that picture. Several: they are one
 * scene. `answer` is true when the sentence matches the pictures.
 */
export interface TrueFalseItem {
  readonly kind: 'true-false';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly pictures: readonly string[];
  readonly sentence: string;
  readonly answer: boolean;
}

/**
 * Read (or hear) the story lines, then tap the 3–4 shuffled pictures in story order to number
 * them 1, 2, 3…. `order` lists picture indices in story order: `pictures[order[0]]` is number 1.
 */
export interface NumberPicturesItem {
  readonly kind: 'number-pictures';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly lines: readonly string[];
  readonly pictures: readonly string[];
  readonly order: readonly number[];
}

/** One word in the bank: English word, Vietnamese gloss, emoji/SVG picture or none. */
export interface EnglishWord {
  readonly word: string;
  readonly gloss: string;
  readonly picture: string | null;
}

/** A stage's sample content (2A maps units to stages in `units.ts`). */
export interface EnglishUnit {
  readonly id: string;
  readonly stage: number;
  readonly title: string;
  readonly skillIds: readonly EnglishSkillId[];
  readonly words: readonly EnglishWord[];
  readonly items: readonly EnglishItem[];
  /** Rounds in this stage's run (expansion Phase 0; absent = the book's 8). */
  readonly rounds?: number;
  /** What the stage is for (absent = a plain unit stage). */
  readonly kind?: 'unit' | 'review' | 'reading' | 'phonics';
  /** Which block the stage belongs to (1A/2A own the grouping). */
  readonly block?: string;
  /** Fixed rounds in order (length = rounds): the run plays these instead of planning. */
  readonly script?: readonly EnglishScriptSlot[];
  /** Finished content a child may play (the LOOK workbook gates its stages on it). */
  readonly ready?: true;
}

/** A true/false card: one picture ("It's a kite.") or a row ("There are three cows."). */
export type TrueFalseLayout = 'single' | 'row';

/** One scripted round: the skill it records under and the kind it shows. */
export interface EnglishScriptSlot {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
  /** A fill-pattern round shows the answer's picture above the sentence (picture fill). */
  readonly pictureFill?: true;
  /** A true-false round fixes its card's layout (else either, by chance). */
  readonly trueFalseLayout?: TrueFalseLayout;
}

/**
 * A book pack (or a synthetic fixture): version 1, optional stage, the items,
 * and optional image data by id (the `'images'` part of the pack contract).
 * `book` names the book the pack belongs to (absent = `cec`, the island);
 * the validator checks the items against that book's skill ids.
 */
export interface EnglishPack {
  readonly version: 1;
  readonly stage?: number;
  readonly book?: EnglishBookId;
  readonly items: readonly EnglishItem[];
  /** The book stage each item belongs to, index for index (the `items` part sends it). */
  readonly itemStages?: readonly number[];
  readonly images?: Readonly<Record<string, string>>;
}
