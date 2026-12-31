// Picking a sentence and the wrong scenes beside it, for the sentence forms. The
// sentence table comes in as a parameter. A wrong scene is another sentence's scene,
// never both pictures of the right one: one wrong scene shares the first picture, one
// shares the second, so the child must read the whole sentence. A sentence with no
// neighbour sharing exactly one picture is never dealt to those forms. Buttons may
// carry an svg: drawing; the matching card takes only single-emoji pictures, because
// its right side prints words.
import type { Rng } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { headOf, pick, soundAlike } from './viet-pick';
import { rhymesReadAlike } from './viet-rhyme-groups';

/** A sentence with a scene: cards and, when one fits, its two pictures. Deed sentences
 * of stage 16 are scene sentences too; they carry no asked card. */
export interface SceneSentence {
  readonly cards: readonly string[];
  readonly pictures?: readonly [string, string];
  /** The card asked about and its two wrong words, when the row carries them. */
  readonly asked?: string;
  readonly wrong?: readonly [string, string];
  /** A nature sentence's seen picture and the two that differ in number or colour. */
  readonly seen?: { readonly right: string; readonly wrong: readonly [string, string] };
}

/** Any sentence table row: short sentences always have pictures, theme ones may not. */
export interface AnySentence extends SceneSentence {
  readonly asked: string;
  readonly wrong: readonly [string, string];
}

export const sentenceText = (sentence: SceneSentence): string => sentence.cards.join(' ');

/** The same sentence as the child sees it whole: printed as in a book, not as cards. */
export const printedSentence = (sentence: SceneSentence): PromptRef => ({
  key: 'sentence',
  params: { sentence: sentenceText(sentence) },
});

/** A button carrying a whole sentence, printed as in a book. */
export const sentenceOption = (sentence: SceneSentence, correct: boolean): ChoiceOption => ({
  id: sentenceText(sentence),
  label: printedSentence(sentence),
  correct,
});

/** The sentence with its asked card replaced, by a blank or by a wrong word. */
export function sentenceWith(sentence: AnySentence, word: string): string {
  const at = sentence.cards.indexOf(sentence.asked);
  return sentence.cards.map((card, i) => (i === at ? word : card)).join(' ');
}

const graphemes = new Intl.Segmenter('vi', { granularity: 'grapheme' });

const SINGLE_EMOJI = new Map<string, boolean>();

/** One emoji standing alone: a joined picture (👩‍🏫) is one, an svg: drawing is none.
 * Remembered per picture: a run draws hundreds of questions from one table, and
 * segmenting the same pictures again is the slowest part of dealing one. */
export const singleEmoji = (picture: string): boolean => {
  let single = SINGLE_EMOJI.get(picture);
  if (single === undefined) {
    single = !picture.startsWith('svg:') && [...graphemes.segment(picture)].length === 1;
    SINGLE_EMOJI.set(picture, single);
  }
  return single;
};

const buttonPicture = (picture: string): boolean =>
  singleEmoji(picture) || picture.startsWith('svg:');

const BUTTON_SENTENCES = new WeakMap<readonly SceneSentence[], SceneSentence[]>();
const PICTURED_SENTENCES = new WeakMap<readonly SceneSentence[], SceneSentence[]>();

/** Sentences whose two pictures can stand on a button, remembered per table. */
export const buttonSentences = <S extends SceneSentence>(table: readonly S[]): S[] => {
  let sentences = BUTTON_SENTENCES.get(table) as S[] | undefined;
  if (!sentences) {
    sentences = table.filter((sentence) => sentence.pictures?.every(buttonPicture));
    BUTTON_SENTENCES.set(table, sentences);
  }
  return sentences;
};

/** Sentences whose two pictures are each one emoji, for the matching card. */
export const picturedSentences = <S extends SceneSentence>(table: readonly S[]): S[] => {
  let sentences = PICTURED_SENTENCES.get(table) as S[] | undefined;
  if (!sentences) {
    sentences = table.filter((sentence) => sentence.pictures?.every(singleEmoji));
    PICTURED_SENTENCES.set(table, sentences);
  }
  return sentences;
};

/** A sentence drawn from the usable part of the table. */
export function pickSentence<S extends SceneSentence>(
  rng: Rng,
  table: readonly S[],
  usable: (sentence: S) => boolean = () => true,
): S {
  const pool = table.filter(usable);
  if (!pool.length) throw new Error('viet sentence: empty sentence table');
  return pick(rng, pool);
}

/** Two sentences read the same somewhere: syllable by syllable, same first sound and tone,
 * rhymes alike by ear (including iên/iêng and their kin in RHYME_SAME_SOUND). */
export function sentencesReadAlike(a: SceneSentence, b: SceneSentence): boolean {
  const left = sentenceText(a);
  const right = sentenceText(b);
  if (left === right) return false;
  if (soundAlike(left, right)) return true;
  const one = left.split(' ');
  const two = right.split(' ');
  return (
    one.length === two.length &&
    one.every((syllable, at) => {
      if (syllable === two[at]) return true;
      const first = headOf(syllable);
      const second = headOf(two[at] as string);
      return Boolean(
        first &&
          second &&
          first.initial === second.initial &&
          first.tone === second.tone &&
          rhymesReadAlike(first.rhyme, second.rhyme),
      );
    })
  );
}
