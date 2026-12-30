// The nature sentences of stage 18: five to eight syllables, counting and
// colour sentences with a seen picture, scenes, and wrong words near the
// right word in spelling.
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import { STAGE18_SENTENCES } from './nature-sentences-stage18';
import { SCENE_PICTURES } from './scene-pictures';
import { isPartOf, PICTURE_NAMES, readsAlike, TABLE_PICTURES } from './sentence-checks';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, splitSyllable } from './syllable';

const NEW_RHYMES = new Set(
  STAGE_SOUNDS.filter((stage) => stage.stage >= 9 && stage.stage <= 12).flatMap(
    (stage) => stage.rhymes,
  ),
);
const NUMBERS = new Set(['một', 'hai', 'ba']);
const COLOURS = new Set(['đỏ', 'xanh', 'vàng', 'hồng', 'trắng', 'cam', 'xám']);

describe('the nature sentences', () => {
  it('48 sentences, 5 to 8 syllables, 4 to 6 cards, every syllable sound', () => {
    expect(STAGE18_SENTENCES).toHaveLength(48);
    expect(new Set(STAGE18_SENTENCES.map((one) => one.cards.join('|'))).size).toBe(48);
    for (const sentence of STAGE18_SENTENCES) {
      const text = sentence.cards.join(' ');
      expect(sentence.cards.length, text).toBeGreaterThanOrEqual(4);
      expect(sentence.cards.length, text).toBeLessThanOrEqual(6);
      expect(text.split(' ').length, text).toBeGreaterThanOrEqual(5);
      expect(text.split(' ').length, text).toBeLessThanOrEqual(8);
      expect(text, text).toBe(text.toLowerCase());
      for (const word of [...sentence.cards, ...sentence.wrong])
        for (const syllable of word.split(' ')) {
          expect(splitSyllable(syllable), word).toBeDefined();
          expect(isSoundSyllable(syllable), word).toBe(true);
          expect(isBlockedSyllable(syllable), word).toBe(false);
        }
    }
  });

  it('at least 10 counting, 6 colour and 10 scene sentences, 26 pictured in all', () => {
    const counting = STAGE18_SENTENCES.filter((one) => one.seen && NUMBERS.has(one.asked));
    const colour = STAGE18_SENTENCES.filter((one) => one.seen && COLOURS.has(one.asked));
    const scenes = STAGE18_SENTENCES.filter((one) => one.pictures);
    expect(counting.length).toBeGreaterThanOrEqual(10);
    expect(colour.length).toBeGreaterThanOrEqual(6);
    expect(scenes.length).toBeGreaterThanOrEqual(10);
    expect(
      STAGE18_SENTENCES.filter((one) => one.seen || one.pictures).length,
    ).toBeGreaterThanOrEqual(26);
    for (const sentence of counting) {
      const seen = sentence.seen;
      expect(seen, sentence.cards.join(' ')).toBeDefined();
      const counts = [seen?.right ?? '', ...(seen?.wrong ?? [])].map(
        (picture) => [...picture].length,
      );
      expect(new Set(counts).size).toBe(3);
      for (const count of counts) {
        expect(count).toBeGreaterThanOrEqual(1);
        expect(count).toBeLessThanOrEqual(3);
      }
    }
    for (const sentence of STAGE18_SENTENCES)
      for (const picture of sentence.pictures ?? [])
        expect(
          TABLE_PICTURES.has(picture) || picture in SCENE_PICTURES || picture === 'svg:friend',
          picture,
        ).toBe(true);
  });

  it('the asked card stands in the sentence, the wrong words nowhere near it', () => {
    const counts = new Map<string, number>();
    for (const sentence of STAGE18_SENTENCES) {
      expect(sentence.cards, sentence.asked).toContain(sentence.asked);
      for (const wrong of sentence.wrong) {
        if (!sentence.seen) counts.set(wrong, (counts.get(wrong) ?? 0) + 1);
        expect(wrong.split(' ').length, wrong).toBe(sentence.asked.split(' ').length);
        expect(isPartOf(wrong, sentence.asked), `${sentence.asked} / ${wrong}`).toBe(false);
        expect(isPartOf(sentence.asked, wrong), `${sentence.asked} / ${wrong}`).toBe(false);
        for (const card of sentence.cards)
          if (card !== sentence.asked) expect(wrong, card).not.toBe(card);
        for (const picture of sentence.pictures ?? [])
          expect(PICTURE_NAMES.get(picture)?.has(wrong), `${picture} / ${wrong}`).not.toBe(true);
      }
      const words = [sentence.asked, ...sentence.wrong];
      for (let i = 0; i < words.length; i++)
        for (let j = i + 1; j < words.length; j++)
          expect(readsAlike(words[i] ?? '', words[j] ?? ''), words.join(' / ')).toBe(false);
    }
    for (const [wrong, count] of counts) expect(count, wrong).toBeLessThanOrEqual(2);
  });

  it('at least 40 sentences carry a rhyme of stages 9 to 12, 30 such syllables in all', () => {
    const distinct = new Set<string>();
    let carrying = 0;
    for (const sentence of STAGE18_SENTENCES) {
      let has = false;
      for (const syllable of sentence.cards.join(' ').split(' ')) {
        const rhyme = splitSyllable(syllable)?.rhyme ?? '';
        if (NEW_RHYMES.has(rhyme)) {
          has = true;
          distinct.add(syllable);
        }
      }
      if (has) carrying++;
    }
    expect(carrying).toBeGreaterThanOrEqual(40);
    expect(distinct.size).toBeGreaterThanOrEqual(30);
  });
});
