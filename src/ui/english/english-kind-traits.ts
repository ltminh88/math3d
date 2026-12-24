// Per-kind round traits (expansion Phase 0): what the run does with an item
// of each kind, beyond the widget itself. `speakPrompt` gates the "🔊 Nghe"
// button (the run speaks the item's prompt); `helpOnceOnRung1` makes hint
// rung 1 show the widget's one-time help. Only `order-words` uses the help
// today — the traits table exists so 3A/3B can flip a kind without touching
// the run or the daily adapter.
import type { EnglishItem, EnglishItemKind } from '../../english/english-types';

export interface EnglishKindTraits {
  /** The "🔊 Nghe" button speaks the item's prompt. */
  readonly speakPrompt: boolean;
  /** Hint rung 1 shows the widget's one-time help. */
  readonly helpOnceOnRung1: boolean;
  /**
   * One miss narrows the answer to a guess (true-false's two buttons, a numbered board after a
   * marked check), so the run offers no hint and any miss pays nothing.
   */
  readonly anyMissPaysNothing: boolean;
  /** Misses before the run shows the answer: 2 for a board checked as a whole, 3 otherwise. */
  readonly revealAfterMisses: 2 | 3;
}

const PLAIN: EnglishKindTraits = {
  speakPrompt: true,
  helpOnceOnRung1: false,
  anyMissPaysNothing: false,
  revealAfterMisses: 3,
};

export const ENGLISH_KIND_TRAITS: Readonly<Record<EnglishItemKind, EnglishKindTraits>> =
  Object.freeze({
    'listen-pick-picture': PLAIN,
    'match-pairs': PLAIN,
    'order-words': { ...PLAIN, helpOnceOnRung1: true },
    'fill-pattern': PLAIN,
    'letter-pick': PLAIN,
    // 3A: the pad speaks the letter (the 🔊 button), no one-time help.
    'trace-letter': PLAIN,
    // 3B: the sentence is the prompt; the read item speaks per line instead
    // (its widget gives each text line its own speaker button), so the run
    // button stays off for it.
    'listen-choose-sentence': PLAIN,
    'read-and-answer': { ...PLAIN, speakPrompt: false },
    'same-initial-sound': PLAIN,
    'true-false': { ...PLAIN, anyMissPaysNothing: true },
    // The run button reads the whole story; each line also has its own speaker.
    'number-pictures': { ...PLAIN, anyMissPaysNothing: true, revealAfterMisses: 2 },
    // Each picture or word in the list has its own speaker; the run button would read the answers.
    'word-search': { ...PLAIN, speakPrompt: false },
    // The run button would read the answer; the card reads the sentence once it is built.
    'sentence-builder': { ...PLAIN, speakPrompt: false, helpOnceOnRung1: true },
    // The speaker reads the command; a hint lights the place, then the sticker. A wrong
    // placing marks both taps without saying which half is wrong, so the hint stays and a
    // corrected second try pays; two wrong placings show the answer.
    'place-sticker': { ...PLAIN, helpOnceOnRung1: true, revealAfterMisses: 2 },
    // The speaker reads the sentence; a hint lights the thing, then the color. A wrong
    // coloring marks both taps without saying which half is wrong, so the hint stays and a
    // corrected second try pays; two wrong colorings show the answer.
    'color-by-text': { ...PLAIN, helpOnceOnRung1: true, revealAfterMisses: 2 },
    // The speaker reads the prompt; a hint says the letter's key word, then lights the
    // right small letter. Two wrong picks show the answer.
    'case-pair': { ...PLAIN, helpOnceOnRung1: true, revealAfterMisses: 2 },
    // The run speaker stays off: the board's own button plays the pack clip, so the pack
    // sentence never reaches the clip maps or Web Speech. A hint replays the clip, then
    // lights the scene; two wrong scenes show the answer.
    'value-check': { ...PLAIN, speakPrompt: false, helpOnceOnRung1: true, revealAfterMisses: 2 },
  });

export function kindTraits(kind: EnglishItemKind): EnglishKindTraits {
  return ENGLISH_KIND_TRAITS[kind];
}

/** A spelling item (letter tiles under a picture), as opposed to a word-order sentence.
 * Structural, so a lent spell round (phase 2) counts too, not only `en-lwb-spell`. */
export const isSpellItem = (item: EnglishItem): boolean =>
  item.kind === 'order-words' &&
  item.picture !== undefined &&
  item.words.every((word) => /^[a-z]$/.test(word)) &&
  !item.skillId.includes('-pattern');

/** A board that matches written sentences (not single words) to pictures. */
export const isSentenceMatch = (item: EnglishItem): boolean =>
  item.kind === 'match-pairs' && item.skillId === 'en-lwb-sentence-match';

/** What the game placed that the reward tier counts as misses: letters on a spelling item, pairs
 * on a sentence board, cards on a built sentence, first letters lit in a word search, and a
 * place, sticker, thing or color lit by a two-tap hint. */
export function placedTilesForTier(item: EnglishItem, placed: number): number {
  const counts =
    isSpellItem(item) ||
    isSentenceMatch(item) ||
    item.kind === 'sentence-builder' ||
    item.kind === 'word-search' ||
    item.kind === 'place-sticker' ||
    item.kind === 'color-by-text' ||
    item.kind === 'case-pair' ||
    item.kind === 'value-check';
  return counts ? placed : 0;
}

/** Misses after which the run places one tile for the child (counted as a hint), or null. */
export function autoHelpAfterMisses(item: EnglishItem): number | null {
  return isSpellItem(item) ? 2 : null;
}
