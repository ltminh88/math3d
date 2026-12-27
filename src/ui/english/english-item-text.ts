// The text of one English item: the words whose gloss may show once it is done, and the text
// the "🔊 Nghe" button speaks. Split from the widget mount so each kind adds its cases here
// without growing the mount.
import {
  keyWordForLetter,
  LOOK_PHONICS_SHORT_VOWELS,
} from '../../english/content/look/look-phonics';
import { LOOK_WORD_BANK } from '../../english/content/look/look-units';
import { verbSenseGloss } from '../../english/content/look/look-verb-senses';
import { ENGLISH_WORD_BANK } from '../../english/content/word-bank';
import type { EnglishItem } from '../../english/english-types';
import { isSentenceMatch, isSpellItem } from './english-kind-traits';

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
    case 'place-sticker':
      return [
        ...item.instruction.split(' '),
        ...item.stickers.map((sticker) => sticker.word),
        ...item.places.map((place) => place.anchor),
      ];
    case 'color-by-text':
      // The three colors and three things carry the sentence's meaning; splitting
      // the sentence too would gloss a compound thing twice over (teddy + bear
      // beside teddy bear) and overflow the compact board's six gloss lines.
      return [
        ...item.colors.map((color) => color.word),
        ...item.objects.map((object) => object.word),
      ];
    case 'case-pair':
      return [item.keyWord];
    case 'value-check':
      // The gloss travels with the pack item and shows from the start.
      return [];
  }
}

/**
 * Word → gloss pairs the widget reveals after the item is done. Looked up in
 * both books' word banks, not the stage unit: pattern sentences come from the
 * shared sentence bank, so a stage-1 sentence may teach a word from a later
 * block ("I can swim", "I see the sun") — its gloss must still show. A Look item may use a word the CEC bank never had (glue, sharpener), so
 * the CEC-only lookup dropped its gloss; on a word in both banks the playing
 * book's gloss wins (orange is the fruit in CEC, the color in Look).
 */
export function glossesFor(item: EnglishItem): { word: string; vi: string }[] {
  if (item.kind === 'letter-pick' && item.word) {
    // The word behind "b_t" is the bat of its picture; the book's bank only knows the one for balls.
    const pictured = LOOK_PHONICS_SHORT_VOWELS.find(({ word }) => word === item.word);
    return pictured ? [{ word: pictured.word, vi: pictured.gloss }] : [];
  }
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
    // Sentences carry their punctuation (listen-choose punctuates the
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
  // The letter pair itself leads the gloss, then its key word.
  if (item.kind === 'case-pair') {
    out.unshift({
      word: `${item.letter.toUpperCase()} ${item.letter}`,
      vi: `chữ ${item.letter.toUpperCase()}`,
    });
  }
  return out;
}

/** The text "🔊 Nghe" speaks for each kind (the word, or the whole sentence). */
export function speakTextFor(item: EnglishItem): string {
  switch (item.kind) {
    case 'listen-pick-picture':
      return item.word;
    case 'letter-pick':
      return item.word ?? item.prompt;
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
      // The "🔊 Nghe" button reads the phonics key word for the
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
    case 'place-sticker':
      return item.instruction;
    case 'color-by-text':
      return item.sentence;
    case 'case-pair':
      return item.prompt;
    case 'value-check':
      // Nothing for the speaker: the board plays the pack clip itself, so the pack
      // sentence never needs a public clip and never falls back to Web Speech.
      return '';
  }
}
