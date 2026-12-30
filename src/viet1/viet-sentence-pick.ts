// Picking a sentence and the wrong scenes beside it, for the sentence forms. The
// sentence table comes in as a parameter. A wrong scene is another sentence's scene,
// never both pictures of the right one: one wrong scene shares the first picture, one
// shares the second, so the child must read the whole sentence. A sentence with no
// neighbour sharing exactly one picture is never dealt to those forms. Buttons may
// carry an svg: drawing; the matching card takes only single-emoji pictures, because
// its right side prints words.
import type { Rng } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { headOf, pick, shuffled, soundAlike } from './viet-pick';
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

/** One emoji standing alone: a joined picture (👩‍🏫) is one, an svg: drawing is none. */
export const singleEmoji = (picture: string): boolean =>
  !picture.startsWith('svg:') && [...graphemes.segment(picture)].length === 1;

const buttonPicture = (picture: string): boolean =>
  singleEmoji(picture) || picture.startsWith('svg:');

/** Sentences whose two pictures can stand on a button. */
export const buttonSentences = <S extends SceneSentence>(table: readonly S[]): S[] =>
  table.filter((sentence) => sentence.pictures?.every(buttonPicture));

/** Sentences whose two pictures are each one emoji, for the matching card. */
export const picturedSentences = <S extends SceneSentence>(table: readonly S[]): S[] =>
  table.filter((sentence) => sentence.pictures?.every(singleEmoji));

const pairKey = (pictures: readonly [string, string]): string => [...pictures].sort().join('|');

type Exclude<S extends SceneSentence> = (sentence: S) => boolean;

/** Other scenes that may stand beside this one: a different pair, not excluded. */
function neighbours<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  exclude: Exclude<S>,
): S[] {
  if (!target.pictures) return [];
  const seen = new Set([pairKey(target.pictures)]);
  const rest: S[] = [];
  for (const sentence of buttonSentences(table)) {
    if (exclude(sentence) || !sentence.pictures) continue;
    const key = pairKey(sentence.pictures);
    if (seen.has(key)) continue;
    seen.add(key);
    rest.push(sentence);
  }
  return rest;
}

const sharesOnly = (target: SceneSentence, other: SceneSentence, at: 0 | 1): boolean =>
  Boolean(
    target.pictures &&
      other.pictures &&
      other.pictures[at] === target.pictures[at] &&
      other.pictures[1 - at] !== target.pictures[1 - at],
  );

const DEAL_CACHE = new WeakMap<
  readonly SceneSentence[],
  WeakMap<SceneSentence, Map<string, boolean>>
>();

/** Two other sentences each share exactly one of this one's pictures, so the two
 * wrong scenes can be dealt and the child must read the whole sentence. Remembered
 * per table and target: the whole table is held against every sentence otherwise.
 * An exclusion carries its name with it, since each call builds a fresh closure and
 * the name is what the memory is kept under. */
export function canDealWrongScenes<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  excluded?: { readonly key: string; readonly test: Exclude<S> },
): boolean {
  const exclude = excluded?.test ?? (() => false);
  const excludeKey = excluded?.key ?? '';
  let byTarget = DEAL_CACHE.get(table);
  if (!byTarget) {
    byTarget = new WeakMap();
    DEAL_CACHE.set(table, byTarget);
  }
  let byKey = byTarget.get(target);
  if (!byKey) {
    byKey = new Map();
    byTarget.set(target, byKey);
  }
  let dealt = byKey.get(excludeKey);
  if (dealt === undefined) {
    let count = 0;
    dealt = neighbours(target, table, exclude).some(
      (other) => (sharesOnly(target, other, 0) || sharesOnly(target, other, 1)) && ++count === 2,
    );
    byKey.set(excludeKey, dealt);
  }
  return dealt;
}

/** A wrong scene stands on each side: one sharing the first picture, one the second. */
export function hasWrongSceneEachSide<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  exclude: Exclude<S> = () => false,
): boolean {
  const rest = neighbours(target, table, exclude);
  return (
    rest.some((other) => sharesOnly(target, other, 0)) &&
    rest.some((other) => sharesOnly(target, other, 1))
  );
}

/** Two wrong scenes: one sharing the first picture, one the second, when both stand. */
export function wrongSentences<S extends SceneSentence>(
  rng: Rng,
  target: S,
  table: readonly S[],
  exclude: Exclude<S> = () => false,
): S[] {
  const rest = neighbours(target, table, exclude);
  const first = rest.filter((other) => sharesOnly(target, other, 0));
  const second = rest.filter((other) => sharesOnly(target, other, 1));
  const chosen: S[] = [];
  if (first.length && second.length) chosen.push(pick(rng, first), pick(rng, second));
  else
    for (const one of shuffled(rng, [...first, ...second])) {
      if (chosen.length >= 2) break;
      if (!chosen.includes(one)) chosen.push(one);
    }
  if (chosen.length < 2) throw new Error('viet sentence: no two wrong scenes');
  return chosen;
}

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
