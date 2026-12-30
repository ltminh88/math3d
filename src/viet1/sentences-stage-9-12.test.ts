// The short ordering-card sentences of stages 9–12: three or four syllables,
// one word a card, the asked card carrying a rhyme new to its stage, two
// wrong words that no longer fit the two pictures, and every syllable
// learned by its stage and unblocked.
import { describe, expect, it } from 'vitest';
import { BLOCKED_SYLLABLES, isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { STAGE9_SENTENCES } from './sentences-stage9';
import { STAGE10_SENTENCES } from './sentences-stage10';
import { STAGE11_SENTENCES } from './sentences-stage11';
import { STAGE12_SENTENCES } from './sentences-stage12';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, splitSyllable } from './syllable';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS } from './words';
import { STAGE5_WORDS } from './words-stage5';
import { STAGE6_WORDS } from './words-stage6';
import { STAGE7_WORDS } from './words-stage7';
import { STAGE8_WORDS } from './words-stage8';
import { STAGE9_WORDS } from './words-stage9';
import { STAGE10_WORDS } from './words-stage10';
import { STAGE11_WORDS } from './words-stage11';
import { STAGE12_WORDS } from './words-stage12';

const STAGES = [
  [9, STAGE9_SENTENCES, 24],
  [10, STAGE10_SENTENCES, 32],
  [11, STAGE11_SENTENCES, 24],
  [12, STAGE12_SENTENCES, 40],
] as const;

const TABLE_PICTURES = new Set(
  [
    STAGE1_WORDS,
    STAGE2_WORDS,
    STAGE3_WORDS,
    STAGE4_WORDS,
    STAGE5_WORDS,
    STAGE6_WORDS,
    STAGE7_WORDS,
    STAGE8_WORDS,
    STAGE9_WORDS,
    STAGE10_WORDS,
    STAGE11_WORDS,
    STAGE12_WORDS,
  ]
    .flat()
    .map((word) => word.picture)
    .filter(Boolean),
);

// viết and cá sấu are everyday words blocked only because they sound like
// a blocked syllable in one region; checked by written letters instead.
const BLOCKED_EXEMPT = new Set(['viết', 'cá sấu']);

describe('the short sentences of stages 9 to 12', () => {
  it.each(STAGES)('stage %i has its sentences', (_stage, sentences, count) => {
    expect(sentences).toHaveLength(count);
    const seen = new Set(sentences.map((sentence) => sentence.cards.join('|')));
    expect(seen.size).toBe(count);
  });

  it('every sentence is three or four syllables, lower case, no full stop', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences) {
        const text = sentence.cards.join(' ');
        expect(text.split(' ').length, text).toBeGreaterThanOrEqual(3);
        expect(text.split(' ').length, text).toBeLessThanOrEqual(4);
        expect(text, text).toBe(text.toLowerCase());
        expect(text, text).not.toContain('.');
        expect(sentence.cards, text).not.toContain('và');
      }
  });

  it('every syllable is learned by its stage, sound and unblocked', () => {
    for (const [stage, sentences] of STAGES) {
      const known = learnedBy(stage);
      for (const sentence of sentences)
        for (const word of [...sentence.cards, ...sentence.wrong])
          for (const syllable of word.split(' ')) {
            const split = splitSyllable(syllable);
            expect(split, `${stage}: ${word}`).toBeDefined();
            if (!split) continue;
            expect(known.initials.has(split.initial), `${stage}: ${word}`).toBe(true);
            expect(known.rhymes.has(split.rhyme), `${stage}: ${word}`).toBe(true);
            expect(isSoundSyllable(syllable), `${stage}: ${word}`).toBe(true);
            if (BLOCKED_EXEMPT.has(word))
              expect(BLOCKED_SYLLABLES.has(syllable), `${stage}: ${word}`).toBe(false);
            else expect(isBlockedSyllable(syllable), `${stage}: ${word}`).toBe(false);
          }
    }
  });

  it('the asked card stands in the sentence and carries a new rhyme', () => {
    for (const [stage, sentences] of STAGES) {
      const fresh = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
      for (const sentence of sentences) {
        expect(sentence.cards, sentence.asked).toContain(sentence.asked);
        expect(
          sentence.asked
            .split(' ')
            .some((syllable) => fresh.has(splitSyllable(syllable)?.rhyme ?? '')),
          `${stage}: ${sentence.asked}`,
        ).toBe(true);
        expect(new Set(sentence.wrong).size, sentence.asked).toBe(2);
        expect(sentence.wrong, sentence.asked).not.toContain(sentence.asked);
      }
    }
  });

  it('the two pictures are different table pictures', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences) {
        expect(sentence.pictures[0]).not.toBe(sentence.pictures[1]);
        for (const picture of sentence.pictures)
          expect(TABLE_PICTURES.has(picture), picture).toBe(true);
      }
  });


  it('at least sixteen sentences a stage have two single-emoji pictures', () => {
    const segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' });
    const single = (picture: string) =>
      !picture.startsWith('svg:') && [...segmenter.segment(picture)].length === 1;
    for (const [, sentences] of STAGES) {
      const both = sentences.filter((sentence) => sentence.pictures.every(single));
      expect(both.length).toBeGreaterThanOrEqual(16);
      // Many of those share exactly one picture with another sentence, so
      // each can stand as a wrong choice for the other.
      const sharing = both.filter((sentence) =>
        both.some(
          (other) =>
            other !== sentence &&
            sentence.pictures.filter((picture) => other.pictures.includes(picture)).length === 1,
        ),
      );
      expect(sharing.length).toBeGreaterThanOrEqual(16);
    }
  });

  it('no verb stands more than four times, and no verb with the same object twice', () => {
    for (const [, sentences] of STAGES) {
      const verbs = new Map<string, number>();
      const pairs = new Set<string>();
      for (const sentence of sentences) {
        const verb = sentence.cards[1] ?? '';
        verbs.set(verb, (verbs.get(verb) ?? 0) + 1);
        const pair = `${verb}|${sentence.cards[sentence.cards.length - 1]}`;
        expect(pairs.has(pair), pair).toBe(false);
        pairs.add(pair);
      }
      for (const [verb, count] of verbs) expect(count, verb).toBeLessThanOrEqual(4);
    }
  });
});
