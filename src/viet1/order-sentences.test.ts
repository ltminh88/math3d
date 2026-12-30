// The ordering-card sentences of stage 4: at least thirty short sentences, three or four
// cards, one word a card, every syllable learned by stage 4, the two pictures (who, and
// what) already settled in the word table, lower case and no full stop. The plan's
// words-stage-1-4.md prints the same table for review.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { ORDER_SENTENCES } from './order-sentences';
import { isSoundSyllable, splitSyllable } from './syllable';
import { wordsUpTo } from './words';

describe('the ordering sentences of stage 4', () => {
  it('at least thirty different sentences of three or four cards', () => {
    expect(ORDER_SENTENCES.length).toBeGreaterThanOrEqual(30);
    const sentences = ORDER_SENTENCES.map((sentence) => sentence.cards.join(' '));
    expect(new Set(sentences).size).toBe(sentences.length);
    for (const sentence of ORDER_SENTENCES) {
      expect(sentence.cards.length).toBeGreaterThanOrEqual(3);
      expect(sentence.cards.length).toBeLessThanOrEqual(4);
      expect(new Set(sentence.cards).size).toBe(sentence.cards.length);
    }
  });

  it('every syllable is learned by stage 4, sound and unblocked', () => {
    const known = learnedBy(4);
    for (const sentence of ORDER_SENTENCES)
      for (const card of sentence.cards) {
        expect(card).toBe(card.toLowerCase());
        expect(card).not.toContain('.');
        for (const syllable of card.split(' ')) {
          const split = splitSyllable(syllable);
          expect(split, syllable).toBeDefined();
          if (!split) continue;
          expect(known.initials.has(split.initial), syllable).toBe(true);
          expect(known.rhymes.has(split.rhyme), syllable).toBe(true);
          expect(isSoundSyllable(syllable), syllable).toBe(true);
          expect(isBlockedSyllable(syllable), syllable).toBe(false);
        }
      }
  });

  it('the two pictures are settled pictures, and they differ', () => {
    const settled = new Set(
      wordsUpTo(4)
        .map((word) => word.picture)
        .filter(Boolean),
    );
    for (const sentence of ORDER_SENTENCES) {
      expect(sentence.pictures).toHaveLength(2);
      expect(sentence.pictures[0]).not.toBe(sentence.pictures[1]);
      for (const picture of sentence.pictures) expect(settled.has(picture), picture).toBe(true);
    }
  });

  it('words-stage-1-4.md prints the same table', () => {
    const printed = readFileSync('plans/261229-1400-vietnamese-grade1/words-stage-1-4.md', 'utf8');
    for (const sentence of ORDER_SENTENCES)
      expect(printed, sentence.cards.join(' ')).toContain(
        `| ${sentence.cards.join(' ')} | ${sentence.pictures[0]} | ${sentence.pictures[1]} |`,
      );
  });

  it('47 sentences: no adjective last, no chỉ with an animal (reviewed table)', () => {
    expect(ORDER_SENTENCES).toHaveLength(47);
    const sentences = ORDER_SENTENCES.map((sentence) => sentence.cards.join(' '));
    expect(sentences).not.toContain('mẹ mua cá to');
    expect(sentences).not.toContain('bé vẽ nhà nhỏ');
    expect(sentences).not.toContain('bé chỉ khỉ');
    expect(sentences).not.toContain('cô chỉ hổ');
    expect(sentences).toContain('bé vẽ khỉ');
    expect(sentences).toContain('cô vẽ hổ');
  });
});
