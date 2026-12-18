// Diversity rules for own-written sentence-builder entries, shared by every block: a
// written builder sentence must be a new question, not the generator bank's sentence in
// other pronouns, not another written sentence in other pronouns, and one stage must not
// ask the same verb about the same picture twice. Pronouns (I/We) and the small words
// my/our/the/a/an count as the same word when two sentences are compared.
import { expect } from 'vitest';
import { BUILDER_SENTENCES } from '../look-wb/look-wb-builder-sentences';
import { wordsOf } from '../look-wb/look-wb-sentence-words';
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS } from './look-ex-own-items';

type BuilderEntry = Extract<LookExOwnEntry, { kind: 'sentence-builder' }>;

/** The sentence with I/We and my/our/the/a/an folded to one word each. */
export function foldedBuilderSentence(sentence: string): string {
  return wordsOf(sentence)
    .map((word) => {
      if (word === 'i' || word === 'we') return 'i';
      if (['my', 'our', 'the', 'a', 'an'].includes(word)) return 'the';
      return word;
    })
    .join(' ');
}

const BANK_FOLDED = new Set(
  BUILDER_SENTENCES.map((entry) => foldedBuilderSentence(entry.cards.join(' '))),
);

/** The verb of an "I/We + verb + thing" builder sentence. */
function builderVerb(entry: BuilderEntry): string {
  return wordsOf(entry.sentence)[1] ?? '';
}

/** One builder entry against the generator bank; the pair rules live below. */
export function expectBuilderNotInBank(entry: BuilderEntry): void {
  expect(
    BANK_FOLDED.has(foldedBuilderSentence(entry.sentence)),
    `stage ${entry.stage} "${entry.sentence}" is not a generator bank sentence`,
  ).toBe(false);
}

/**
 * The pair rules for the entries under test, against each other and against every
 * own-written entry already gathered: no two folded sentences alike anywhere, and no
 * two in one stage with the same verb and picture word.
 */
export function expectBuilderDiversity(entries: readonly LookExOwnEntry[]): void {
  const mine = entries.filter((entry): entry is BuilderEntry => entry.kind === 'sentence-builder');
  const gathered = LOOK_EX_OWN_ITEMS.filter(
    (entry): entry is BuilderEntry => entry.kind === 'sentence-builder' && !entries.includes(entry),
  );
  for (const entry of mine) {
    const folded = foldedBuilderSentence(entry.sentence);
    for (const other of [...mine, ...gathered]) {
      if (other === entry) continue;
      expect(
        foldedBuilderSentence(other.sentence) === folded,
        `stage ${entry.stage} "${entry.sentence}" is not alike stage ${other.stage} "${other.sentence}"`,
      ).toBe(false);
      if (other.stage === entry.stage) {
        expect(
          builderVerb(other) === builderVerb(entry) && other.word === entry.word,
          `stage ${entry.stage} "${entry.sentence}" and "${other.sentence}" share no same verb and picture`,
        ).toBe(false);
      }
    }
  }
}
