import { describe, expect, it } from 'vitest';
import { cardTags, grammaticalOrders } from '../../engine/sentence-builder-grammar';
import { lookWordByName } from '../look/look-units';
import { LOOK_STARTER_WORDS } from '../look/look-word-bank-starter';
import { BUILDER_SENTENCES } from './look-wb-builder-sentences';
import { splitByLessonUnit } from './look-wb-item-rules';
import { SENTENCE_BUILDER_FIRST_STAGE } from './look-wb-kind-support';
import { bankWordsIn, earliestStage } from './look-wb-stage-gate-helpers';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { lookWbUnitForStage } from './look-wb-units';

const sentenceOf = (cards: readonly string[]): string => `${cards.join(' ')}.`;
const COLOR_WORDS = LOOK_STARTER_WORDS.map((w) => w.word).filter((w) =>
  /^(red|blue|green|yellow|orange|purple|pink|black|white|brown)$/.test(w),
);

describe('sentence-builder sentences (written content)', () => {
  it('has a pool on every stage from the first builder stage', () => {
    expect(BUILDER_SENTENCES.length).toBeGreaterThanOrEqual(36);
    expect(BUILDER_SENTENCES.map((e) => e.word)).not.toContain('sandcastle');
    expect(BUILDER_SENTENCES.filter((e) => e.minStage <= 2).length).toBeGreaterThanOrEqual(4);
    for (const entry of BUILDER_SENTENCES) {
      expect(entry.minStage).toBeGreaterThanOrEqual(SENTENCE_BUILDER_FIRST_STAGE);
    }
    const sentences = BUILDER_SENTENCES.map((e) => sentenceOf(e.cards));
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it('every lesson has a varied pool of sentences about its own unit', () => {
    const ownCount = (stage: number): number => {
      const pool = BUILDER_SENTENCES.filter((e) => e.minStage <= stage);
      return splitByLessonUnit(lookWbUnitForStage(stage), pool, (e) => e.word)?.own.length ?? 0;
    };
    expect(BUILDER_SENTENCES.filter((e) => e.minStage <= 2).length).toBeGreaterThanOrEqual(9);
    expect(ownCount(3)).toBeGreaterThanOrEqual(11);
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'lesson')) {
      expect(ownCount(row.stage), `stage ${row.stage}`).toBeGreaterThanOrEqual(4);
    }
  });

  it('each sentence is 4–5 cards of one short American sentence about the child', () => {
    for (const { cards } of BUILDER_SENTENCES) {
      const sentence = sentenceOf(cards);
      expect(cards.length, sentence).toBeGreaterThanOrEqual(4);
      expect(cards.length, sentence).toBeLessThanOrEqual(5);
      expect(sentence).toMatch(/^(I|We) [a-z' ]+\.$/);
      expect(sentence).not.toMatch(/colour|favourite|\bmum\b|have a (bath|shower)|trainers/i);
      for (const card of cards) expect(COLOR_WORDS, sentence).not.toContain(card);
    }
  });

  it('shows only pictures that name their word, and reads naturally', () => {
    const unclear = ['zoo', 'park', 'hair', 'friend', 'sandcastle'];
    for (const entry of BUILDER_SENTENCES) expect(unclear).not.toContain(entry.word);
    const sentences = BUILDER_SENTENCES.map((e) => sentenceOf(e.cards));
    expect(sentences).not.toContain('We ride a bike.');
    expect(sentences).not.toContain('We play the guitar.');
    expect(sentences).toContain('We ride our bikes.');
    expect(sentences).toContain('I play the guitar.');
  });

  it('uses only taught words and words the grammar knows', () => {
    for (const { cards } of BUILDER_SENTENCES) {
      for (const card of cards)
        expect(cardTags(card), `${card} in ${cards.join(' ')}`).not.toBeNull();
    }
  });

  it('each sentence names its picture word, a LOOK word with a picture', () => {
    for (const entry of BUILDER_SENTENCES) {
      expect(lookWordByName(entry.word)?.picture, entry.word).toBeTruthy();
      expect(bankWordsIn(sentenceOf(entry.cards)), entry.word).toContain(entry.word);
    }
  });

  it('each sentence starts at the first workbook stage that has taught all its words', () => {
    for (const entry of BUILDER_SENTENCES) {
      const needed = [...new Set([entry.word, ...bankWordsIn(sentenceOf(entry.cards))])];
      expect(earliestStage(needed), sentenceOf(entry.cards)).toBe(entry.minStage);
    }
  });

  it('only one order of the cards is grammatical: the sentence itself', () => {
    for (const { cards } of BUILDER_SENTENCES) {
      expect(grammaticalOrders(cards), cards.join(' ')).toEqual([[...cards]]);
    }
  });
});
