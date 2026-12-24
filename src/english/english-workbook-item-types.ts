// Item shapes of the LOOK workbook's larger kinds: find the words in a letter grid, build a
// sentence from word cards, put a sticker in the commanded place, color a thing by text, and
// pair an uppercase letter with its lowercase.
import type {
  EnglishItemKind,
  EnglishItemSource,
  EnglishPictureChoice,
  EnglishSkillId,
} from './english-core-types';

/** One word hidden in the grid: it starts at (row, col) and reads left to right or top down. */
export interface WordSearchWord {
  readonly word: string;
  readonly picture: string;
  readonly row: number;
  readonly col: number;
  readonly across: boolean;
}

/**
 * Find every word in a square grid of lower-case letters by tapping its first and last letter.
 * `showWords`: the list shows the words; otherwise only their pictures, each with a speaker.
 */
export interface WordSearchItem {
  readonly kind: 'word-search';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly rows: readonly string[];
  readonly words: readonly WordSearchWord[];
  readonly showWords: boolean;
}

/**
 * Tap the word cards into the slots to build the one sentence that goes with the picture.
 * `cards` is that sentence in order; it ends with a full stop the board shows after the slots.
 * `showPicture`: the picture helps while building; otherwise it shows once the sentence is done.
 */
export interface SentenceBuilderItem {
  readonly kind: 'sentence-builder';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly cards: readonly string[];
  readonly picture: string;
  readonly showPicture: boolean;
}

/** One spot in a place-sticker scene: its phrase ("under the desk"), the LOOK word it is by,
 * and that word's picture. */
export interface PlaceStickerSpot {
  readonly phrase: string;
  readonly anchor: string;
  readonly picture: string;
}

/**
 * Hear or read the command, tap a sticker in the tray, tap a place in the scene, then tap Check.
 * Right only when both taps are the commanded ones: `stickers[answerSticker]` at
 * `places[answerPlace]`.
 */
export interface PlaceStickerItem {
  readonly kind: 'place-sticker';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly instruction: string;
  readonly stickers: readonly EnglishPictureChoice[];
  readonly places: readonly PlaceStickerSpot[];
  readonly answerSticker: number;
  readonly answerPlace: number;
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

/**
 * Hear or read the sentence, tap a color swatch, tap the thing it names, then tap Check.
 * Right only when both taps are the named ones: `colors[answerColor]` on
 * `objects[answerObject]`.
 */
export interface ColorByTextItem {
  readonly kind: 'color-by-text';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly sentence: string;
  readonly colors: readonly EnglishPictureChoice[];
  readonly objects: readonly EnglishPictureChoice[];
  readonly answerColor: number;
  readonly answerObject: number;
}

/** See one uppercase letter, tap its lowercase among four, then tap Check. */
export interface CasePairItem {
  readonly kind: 'case-pair';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly prompt: string;
  /** The lowercase target letter; the board shows its uppercase. */
  readonly letter: string;
  readonly keyWord: string;
  readonly choices: readonly string[];
  readonly answer: number;
}

/**
 * Read and hear one sentence, then tap the one of three drawn scenes that goes with it.
 * The sentence, its gloss and its clip come only from the passphrase pack, one item per
 * scheduled unit (`key` and `clipId` name that unit; `clip` is base64 audio data). The
 * scenes are the game's own drawings and never travel in the pack: `scenes` (three neutral
 * scene codes) and `answer` exist only once a play has drawn them, so an item without them
 * is the pack item as it arrived and cannot be answered yet.
 */
export interface ValueCheckItem {
  readonly kind: 'value-check';
  readonly skillId: EnglishSkillId;
  readonly source: EnglishItemSource;
  readonly key: string;
  readonly unit: number;
  readonly sentence: string;
  readonly gloss: string;
  readonly clipId: string;
  readonly clip: string;
  readonly scenes?: readonly string[];
  readonly answer?: number;
}

/** A true/false card: one picture ("It's a kite.") or a row ("There are three cows."). */
export type TrueFalseLayout = 'single' | 'row';

/** The workbook kinds lent to CEC/LOOK stages (phase 2); spell rides order-words. */
export type ExtraKind = 'case-pair' | 'spell-letters' | 'true-false';

/** One scripted workbook round: the skill it records under and the kind it shows. */
export interface EnglishScriptSlot {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
  /** A fill-pattern round shows the answer's picture above the sentence (picture fill). */
  readonly pictureFill?: true;
  /** A true-false round fixes its card's layout (else either, by chance). */
  readonly trueFalseLayout?: TrueFalseLayout;
  /**
   * The own-content round played when no pack item fills this slot: the pack form of the
   * slot cannot be generated safely from own content (a picture fill whose wrong words may
   * stay true, a sentence board before its sentences are taught), so own play uses this
   * skill + kind instead, still recording under the slot's skill.
   */
  readonly ownFallback?: { readonly skillId: EnglishSkillId; readonly kind: EnglishItemKind };
  /**
   * A value-check round names its unit: the stage gate lets a pack item from an earlier
   * stage fill a later round, and this kind has exactly one item per unit, so only that
   * unit's item may take the slot.
   */
  readonly valueCheckUnit?: number;
  /** A lent kind (phase 2) this slot plays, generated from the stage's own words. */
  readonly extraKind?: ExtraKind;
}
