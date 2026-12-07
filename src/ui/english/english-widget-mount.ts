// Mounting one English item's widget (Phase 6): shared by the island run
// (8 rounds) and the daily adapter (1 item). The run owns the feedback line,
// the hint button and the Next button; the widget only reports taps and
// paints its own states (correct / wrong / revealed / gloss).
import { keyWordForLetter } from '../../english/content/look/look-phonics';
import { LOOK_WORD_BANK } from '../../english/content/look/look-units';
import { verbSenseGloss } from '../../english/content/look/look-verb-senses';
import { ENGLISH_WORD_BANK } from '../../english/content/word-bank';
import type { EnglishItem } from '../../english/english-types';
import { isSentenceMatch, isSpellItem, kindTraits } from './english-kind-traits';
import type {
  EnglishWidget,
  EnglishWidgetHooks,
  EnglishWidgetOptions,
} from './english-widget-layout';
import {
  hooksThatDropNotes,
  type WidgetSpeech,
  widgetSpeechOptions,
  widgetThatDropsNotes,
} from './english-widget-speech';
import { mountFillChoice } from './fill-choice';
import { mountInitialSoundGrid } from './initial-sound-grid';
import { mountLetterChoice } from './letter-choice';
import { mountNumberPicturesBoard } from './number-pictures-board';
import { mountPictureChoiceGrid } from './picture-choice-grid';
import { mountReadAnswerCard } from './read-answer-card';
import { mountSentenceBuilderCard } from './sentence-builder-card';
import { mountSentenceChoice } from './sentence-choice';
import { mountTapPairMatcher } from './tap-pair-matcher';
import { mountTraceLetterPad } from './trace-letter-pad';
import { mountTrueFalseCard } from './true-false-card';
import { mountWordSearchBoard } from './word-search-board';
import { mountWordTileOrder } from './word-tile-order';
import './look-wb-variants.css';

/** The words of an item whose gloss may show (a sentence order item is handled by its caller). */
function glossCandidates(item: EnglishItem): readonly string[] {
  switch (item.kind) {
    case 'listen-pick-picture':
      return [item.word];
    case 'letter-pick':
      return [item.prompt];
    case 'fill-pattern':
      return [item.sentence[item.blankIndex] as string];
    case 'match-pairs':
      return item.pairs.flatMap((p) => (isSentenceMatch(item) ? p.word.split(' ') : [p.word]));
    case 'trace-letter':
      return [item.letter];
    case 'listen-choose-sentence':
    case 'true-false':
      return item.sentence.split(' ');
    case 'read-and-answer':
      return [...item.text.join(' ').split(' '), ...item.question.split(' ')];
    case 'same-initial-sound':
      return item.choices.map((c) => c.word);
    case 'number-pictures':
      return item.lines.join(' ').split(' ');
    case 'order-words':
      return [item.words.join('')];
    case 'word-search':
      return item.words.map((w) => w.word);
    case 'sentence-builder':
      return item.cards;
  }
}

/**
 * Word → gloss pairs the widget reveals after the item is done. Looked up in
 * both books' word banks, not the stage unit: pattern sentences come from the
 * shared sentence bank, so a stage-1 sentence may teach a word from a later
 * block ("I can swim", "I see the sun") — its gloss must still show. R256:
 * a Look item may use a word the CEC bank never had (glue, sharpener), so
 * the CEC-only lookup dropped its gloss; on a word in both banks the playing
 * book's gloss wins (orange is the fruit in CEC, the colour in Look).
 */
export function glossesFor(item: EnglishItem): { word: string; vi: string }[] {
  const cecByWord = new Map(ENGLISH_WORD_BANK.map((w) => [w.word, w.gloss]));
  const lookByWord = new Map(LOOK_WORD_BANK.map((w) => [w.word, w.gloss]));
  const [primary, secondary] = /^en-(look|lwb)-/.test(item.skillId)
    ? [lookByWord, cecByWord]
    : [cecByWord, lookByWord];
  const byWord = new Map([...secondary, ...primary]);
  const singular = (word: string): string =>
    byWord.has(word) ? word : word.endsWith('s') ? word.slice(0, -1) : word;
  const words =
    item.kind === 'order-words' && !isSpellItem(item)
      ? item.words.map(singular).filter((w) => byWord.has(w))
      : glossCandidates(item);
  const text = speakTextFor(item);
  const out: { word: string; vi: string }[] = [];
  for (const word of words) {
    // Sentences carry their punctuation (R271: listen-choose punctuates the
    // sentence, read-and-answer lines end with '.') and start capitalised,
    // while the banks are bare words — so resolve each word against the bank
    // in order: as written (keeps the 'TV' abbreviation), its singular,
    // lower-cased (sentence-initial capitals), then the lower-cased singular.
    // A sentence whose only bank word is last ("It's a pencil.") must still
    // gloss, or the gloss stays hidden (e2e: Look 11).
    const clean = word.replace(/[.,?!]+$/, '');
    const key = [clean, singular(clean), clean.toLowerCase(), singular(clean.toLowerCase())].find(
      (candidate) => byWord.has(candidate),
    );
    if (!key) continue;
    const vi = verbSenseGloss(key, text) ?? byWord.get(key);
    if (vi && !out.some((g) => g.word === key)) out.push({ word: key, vi });
  }
  return out;
}

/** The text "🔊 Nghe" speaks for each kind (the word, or the whole sentence). */
export function speakTextFor(item: EnglishItem): string {
  switch (item.kind) {
    case 'listen-pick-picture':
      return item.word;
    case 'letter-pick':
      return item.prompt;
    case 'fill-pattern':
      return item.question
        ? `${item.question} ${item.sentence.join(' ')}`
        : item.sentence.join(' ');
    case 'match-pairs':
      return item.pairs.map((p) => p.word).join(isSentenceMatch(item) ? ' ' : ', ');
    case 'order-words':
      if (isSpellItem(item)) return item.words.join('');
      return item.question ? `${item.question} ${item.words.join(' ')}` : item.words.join(' ');
    case 'trace-letter':
      return item.letter;
    case 'listen-choose-sentence':
      return item.sentence;
    case 'read-and-answer':
      return `${item.question} ${item.text.join(' ')}`;
    case 'same-initial-sound':
      // R304: the "🔊 Nghe" button reads the phonics key word for the
      // sound, never the bare letter (a letter name teaches the wrong
      // sound). The generator only makes hearOnly items when the key
      // word has a clip, so this never falls back to Web Speech there;
      // tier 1 speaks the same word.
      return keyWordForLetter(item.sound) ?? item.sound;
    case 'true-false':
      return item.sentence;
    case 'number-pictures':
      return item.lines.join(' ');
    case 'word-search':
      return item.words.map((w) => w.word).join(', ');
    case 'sentence-builder':
      return `${item.cards.join(' ')}.`;
  }
}

export function mountWidget(
  item: EnglishItem,
  hooks: EnglishWidgetHooks,
  speech: WidgetSpeech,
  hideWord: boolean,
): EnglishWidget {
  // The traits table gates the "🔊 Nghe" button: read-and-answer speaks per
  // text line from its own widget (3B), so the run button stays off for it.
  const options: EnglishWidgetOptions = {
    glosses: glossesFor(item),
    ...widgetSpeechOptions(speech, kindTraits(item.kind).speakPrompt ? speakTextFor(item) : null),
    hideWord,
  };
  return widgetThatDropsNotes(mountKind(item, hooksThatDropNotes(hooks, speech), options), speech);
}

function mountKind(
  item: EnglishItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  switch (item.kind) {
    case 'listen-pick-picture':
      return mountPictureChoiceGrid(item, hooks, options);
    case 'letter-pick':
      return mountLetterChoice(item, hooks, options);
    case 'fill-pattern':
      return mountFillChoice(item, hooks, options);
    case 'match-pairs':
      return mountTapPairMatcher(item, hooks, options);
    case 'order-words':
      return mountWordTileOrder(item, hooks, options);
    case 'trace-letter':
      return mountTraceLetterPad(item, hooks, options);
    case 'listen-choose-sentence':
      return mountSentenceChoice(item, hooks, options);
    case 'read-and-answer':
      return mountReadAnswerCard(item, hooks, options);
    case 'same-initial-sound':
      return mountInitialSoundGrid(item, hooks, options);
    case 'true-false':
      return mountTrueFalseCard(item, hooks, options);
    case 'number-pictures':
      return mountNumberPicturesBoard(item, hooks, options);
    case 'word-search':
      return mountWordSearchBoard(item, hooks, options);
    case 'sentence-builder':
      return mountSentenceBuilderCard(item, hooks, options);
  }
}
