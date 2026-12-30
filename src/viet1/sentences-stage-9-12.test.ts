// The short ordering-card sentences of stages 9–12: three or four syllables,
// one word a card, the asked card carrying a rhyme new to its stage, two
// wrong words that no longer fit the two pictures, and every syllable
// learned by its stage and unblocked.
import { describe, expect, it } from 'vitest';
import { BLOCKED_SYLLABLES, isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { isPartOf, PICTURE_NAMES, readsAlike, TABLE_PICTURES } from './sentence-checks';
import { STAGE9_SENTENCES } from './sentences-stage9';
import { STAGE10_SENTENCES } from './sentences-stage10';
import { STAGE11_SENTENCES } from './sentences-stage11';
import { STAGE12_SENTENCES } from './sentences-stage12';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, splitSyllable } from './syllable';

const STAGES = [
  [9, STAGE9_SENTENCES, 24],
  [10, STAGE10_SENTENCES, 32],
  [11, STAGE11_SENTENCES, 24],
  [12, STAGE12_SENTENCES, 40],
] as const;

// viết is an everyday word blocked only because it sounds like a blocked
// syllable in one region; checked by written letters instead.
const BLOCKED_EXEMPT = new Set(['viết']);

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
      // Stage 12 is a revision stage: its asked card may carry any rhyme
      // learned by then (cua and cưa carry ua and ưa of stage 3), not only
      // a rhyme new to stage 12.
      const fresh = new Set(
        stage === 12
          ? STAGE_SOUNDS.slice(0, 12).flatMap((sounds) => sounds.rhymes)
          : (STAGE_SOUNDS[stage - 1]?.rhymes ?? []),
      );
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

  it('a wrong word is no part of the right word, by syllables', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences) {
        for (const wrong of sentence.wrong)
          expect(isPartOf(wrong, sentence.asked), `${sentence.asked} / ${wrong}`).toBe(false);
      }
  });

  it('a wrong word names neither of the two pictures', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences)
        for (const wrong of sentence.wrong)
          for (const picture of sentence.pictures)
            expect(PICTURE_NAMES.get(picture)?.has(wrong), `${picture} / ${wrong}`).not.toBe(true);
  });

  it('the wrong words and the right word never read alike anywhere', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences) {
        const words = [sentence.asked, ...sentence.wrong];
        for (let i = 0; i < words.length; i++)
          for (let j = i + 1; j < words.length; j++)
            expect(readsAlike(words[i] ?? '', words[j] ?? ''), words.join(' / ')).toBe(false);
      }
  });

  it('every stage 12 sentence shares exactly one picture with another', () => {
    for (const sentence of STAGE12_SENTENCES)
      expect(
        STAGE12_SENTENCES.some(
          (other) =>
            other !== sentence &&
            sentence.pictures.filter((picture) => other.pictures.includes(picture)).length === 1,
        ),
        sentence.cards.join(' '),
      ).toBe(true);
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
