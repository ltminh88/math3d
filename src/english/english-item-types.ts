// Item shapes of the core English kinds and the EnglishItem union over every
// kind, workbook kinds included. Pure types; words travel as plain strings.

import type { EnglishItemSource, EnglishPictureChoice, EnglishSkillId } from './english-core-types';
import type {
  CasePairItem,
  ColorByTextItem,
  NumberPicturesItem,
  PlaceStickerItem,
  SentenceBuilderItem,
  TrueFalseItem,
  WordSearchItem,
} from './english-workbook-item-types';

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
  | SentenceBuilderItem
  | PlaceStickerItem
  | ColorByTextItem
  | CasePairItem;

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
