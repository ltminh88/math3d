// The sentences of stage 20: pictured sentences about home and work, and
// text-only sentences whose asked card is a proper name, with the same name
// missing its capital letters as the wrong words.
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import { JOB_PLACES } from './job-places';
import { isPartOf, PICTURE_NAMES, readsAlike, TABLE_PICTURES } from './sentence-checks';
import { STAGE20_NAME_SENTENCES, STAGE20_SENTENCES } from './sentences-stage20';
import { isSoundSyllable, splitSyllable } from './syllable';

const checkSyllables = (word: string): void => {
  for (const syllable of word.split(' ')) {
    const lower = syllable.toLowerCase();
    expect(splitSyllable(lower), word).toBeDefined();
    expect(isSoundSyllable(lower), word).toBe(true);
    expect(isBlockedSyllable(lower), word).toBe(false);
  }
};

describe('the stage 20 sentences', () => {
  it('24 pictured sentences, at least 18 with one order', () => {
    expect(STAGE20_SENTENCES).toHaveLength(24);
    expect(STAGE20_SENTENCES.filter((one) => !one.manyOrders).length).toBeGreaterThanOrEqual(18);
    const pairs = STAGE20_SENTENCES.map((one) => (one.pictures ?? []).join('|'));
    expect(new Set(pairs).size).toBe(24);
    const wrongCounts = new Map<string, number>();
    for (const sentence of STAGE20_SENTENCES) {
      const text = sentence.cards.join(' ');
      expect(sentence.pictures, text).toBeDefined();
      expect(sentence.cards.length, text).toBeGreaterThanOrEqual(3);
      expect(sentence.cards.length, text).toBeLessThanOrEqual(5);
      expect(text, text).toBe(text.toLowerCase());
      expect(sentence.cards, text).toContain(sentence.asked);
      for (const word of [...sentence.cards, ...sentence.wrong]) checkSyllables(word);
      for (const picture of sentence.pictures ?? [])
        expect(TABLE_PICTURES.has(picture), picture).toBe(true);
      expect(
        STAGE20_SENTENCES.some(
          (other) =>
            other !== sentence &&
            (sentence.pictures ?? []).filter((picture) => other.pictures?.includes(picture))
              .length === 1,
        ),
        text,
      ).toBe(true);
      for (const wrong of sentence.wrong) {
        wrongCounts.set(wrong, (wrongCounts.get(wrong) ?? 0) + 1);
        expect(isPartOf(wrong, sentence.asked), wrong).toBe(false);
        expect(isPartOf(sentence.asked, wrong), wrong).toBe(false);
        expect(wrong.split(' ').length, wrong).toBe(sentence.asked.split(' ').length);
        for (const picture of sentence.pictures ?? [])
          expect(PICTURE_NAMES.get(picture)?.has(wrong), wrong).not.toBe(true);
      }
      const words = [sentence.asked, ...sentence.wrong];
      for (let i = 0; i < words.length; i++)
        for (let j = i + 1; j < words.length; j++)
          expect(readsAlike(words[i] ?? '', words[j] ?? ''), words.join(' / ')).toBe(false);
    }
    for (const [wrong, count] of wrongCounts) expect(count, wrong).toBeLessThanOrEqual(2);
  });

  it('24 name sentences, at least 16 names, wrong words missing capitals', () => {
    expect(STAGE20_NAME_SENTENCES).toHaveLength(24);
    expect(new Set(STAGE20_NAME_SENTENCES.map((one) => one.asked)).size).toBeGreaterThanOrEqual(16);
    for (const sentence of STAGE20_NAME_SENTENCES) {
      const text = sentence.cards.join(' ');
      expect(sentence.pictures, text).toBeUndefined();
      expect(sentence.manyOrders, text).toBeUndefined();
      expect(sentence.cards, text).toContain(sentence.asked);
      expect(sentence.asked.split(' '), text).toHaveLength(2);
      const [first = '', second = ''] = sentence.asked.split(' ');
      expect(sentence.wrong, text).toEqual([
        `${first.toLowerCase()} ${second.toLowerCase()}`,
        `${first} ${second.toLowerCase()}`,
      ]);
      for (const word of sentence.cards) checkSyllables(word);
    }
  });

  it('25 jobs, each place once, no syllable shared', () => {
    expect(JOB_PLACES).toHaveLength(25);
    const places = JOB_PLACES.map((one) => one.place);
    expect(new Set(places).size).toBe(places.length);
    for (const one of JOB_PLACES) {
      expect(one.job.length, one.job).toBeLessThanOrEqual(15);
      expect(one.place.length, one.place).toBeLessThanOrEqual(16);
      // Another job can share its card when neither works at the other's place.
      expect(
        JOB_PLACES.filter(
          (other) =>
            other !== one &&
            one.place !== other.place &&
            !(one.alsoAt ?? []).includes(other.place) &&
            !(other.alsoAt ?? []).includes(one.place),
        ).length,
        one.job,
      ).toBeGreaterThanOrEqual(2);
      checkSyllables(one.job);
      checkSyllables(one.place);
      const jobSyllables = new Set(one.job.split(' '));
      for (const syllable of one.place.split(' '))
        expect(jobSyllables.has(syllable), `${one.job} / ${one.place}`).toBe(false);
      for (const also of one.alsoAt ?? []) {
        expect(places, also).toContain(also);
        expect(also, one.job).not.toBe(one.place);
      }
    }
  });
});
