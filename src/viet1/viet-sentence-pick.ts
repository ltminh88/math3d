// Picking a short sentence and the wrong picture pairs beside it, for the sentence forms
// of stages 9–12. The sentence table comes in as a parameter. A wrong pair is another
// sentence's pair, never both pictures of the right one, and at least one wrong button
// shares exactly one picture with the right pair — the same person or the same thing —
// so the child must read the whole sentence. Forms with a picture on a button or on the
// matching card take only sentences whose two pictures are each one emoji.
import type { Rng } from '../learning/seeded-rng';
import type { ShortSentence } from './short-sentence';
import { headOf, pick, shuffled, soundAlike } from './viet-pick';
import { rhymesReadAlike } from './viet-rhyme-groups';

export const sentenceText = (sentence: ShortSentence): string => sentence.cards.join(' ');

/** The sentence with its asked card replaced, by a blank or by a wrong word. */
export function sentenceWith(sentence: ShortSentence, word: string): string {
  const at = sentence.cards.indexOf(sentence.asked);
  return sentence.cards.map((card, i) => (i === at ? word : card)).join(' ');
}

/** One emoji standing alone: no svg: drawing, no joined or two-picture face. */
export const singleEmoji = (picture: string): boolean =>
  !picture.startsWith('svg:') &&
  !picture.includes('\u200d') &&
  [...picture].filter((letter) => letter !== '\ufe0f').length === 1;

export const picturedSentences = (table: readonly ShortSentence[]): ShortSentence[] =>
  table.filter((sentence) => sentence.pictures.every(singleEmoji));

const pairKey = (pictures: readonly [string, string]): string => [...pictures].sort().join('|');

const sharedPictures = (a: readonly [string, string], b: readonly [string, string]): number =>
  a.filter((picture) => b.includes(picture)).length;

/** Two wrong picture pairs for a sentence, at least one sharing exactly one picture. */
export function wrongPairs(
  rng: Rng,
  target: ShortSentence,
  table: readonly ShortSentence[],
  exclude: (sentence: ShortSentence) => boolean = () => false,
): [string, string][] {
  const seen = new Set([pairKey(target.pictures)]);
  const pairs: [string, string][] = [];
  for (const sentence of picturedSentences(table)) {
    if (exclude(sentence)) continue;
    const key = pairKey(sentence.pictures);
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push([sentence.pictures[0], sentence.pictures[1]]);
  }
  const sharing = pairs.filter((pair) => sharedPictures(pair, target.pictures) === 1);
  const rest = pairs.filter((pair) => sharedPictures(pair, target.pictures) === 0);
  const chosen: [string, string][] = [];
  if (sharing.length) chosen.push(pick(rng, sharing));
  for (const pair of shuffled(rng, [...sharing, ...rest])) {
    if (chosen.length >= 2) break;
    if (!chosen.includes(pair)) chosen.push(pair);
  }
  if (chosen.length < 2) throw new Error('viet sentence: no two wrong picture pairs');
  return chosen;
}

/** A sentence whose wrong pairs can be dealt, drawn from the usable part of the table. */
export function pickSentence(
  rng: Rng,
  table: readonly ShortSentence[],
  usable: (sentence: ShortSentence) => boolean = () => true,
): ShortSentence {
  const pool = table.filter(usable);
  if (!pool.length) throw new Error('viet sentence: empty sentence table');
  return pick(rng, pool);
}

/** Two sentences read the same somewhere: syllable by syllable, same first sound and tone,
 * rhymes alike by ear (including iên/iêng and their kin in RHYME_SAME_SOUND). */
export function sentencesReadAlike(a: ShortSentence, b: ShortSentence): boolean {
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
