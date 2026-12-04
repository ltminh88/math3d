import { describe, expect, it } from 'vitest';
import { lookWordByName } from '../look/look-units';
import { LOOK_ALIKE_FAMILIES } from './look-wb-look-alike-families';
import { PICTURE_STORIES } from './look-wb-picture-stories';
import { bankWordsIn, earliestStage } from './look-wb-stage-gate-helpers';

/** The LOOK words a step needs: its picture word and each bank word or phrase in its line. */
const wordsNeeded = (step: { word: string; line: string }): string[] => [
  ...new Set([step.word, ...bankWordsIn(step.line)]),
];

describe('picture stories (written content)', () => {
  it('every step is a LOOK word with a picture, all different within a story', () => {
    expect(PICTURE_STORIES.some((s) => s.steps.length === 3)).toBe(true);
    expect(PICTURE_STORIES.some((s) => s.steps.length === 4)).toBe(true);
    for (const { steps } of PICTURE_STORIES) {
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(steps.length).toBeLessThanOrEqual(4);
      const pictures = steps.map((step) => lookWordByName(step.word)?.picture);
      for (const [i, picture] of pictures.entries()) expect(picture, steps[i]?.word).toBeTruthy();
      expect(new Set(pictures).size).toBe(steps.length);
    }
  });

  it('no story shows two pictures from one look-alike family', () => {
    for (const { steps } of PICTURE_STORIES) {
      const words = steps.map((step) => step.word);
      for (const family of LOOK_ALIKE_FAMILIES) {
        const hits = words.filter((w) => family.includes(w));
        expect(hits.length, `${words.join(' > ')}: ${hits.join(', ')}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('each story starts at the first workbook stage that has taught all its words', () => {
    for (const { minStage, steps } of PICTURE_STORIES) {
      const needed = [...new Set(steps.flatMap(wordsNeeded))];
      expect(earliestStage(needed), steps.map((s) => s.word).join(' > ')).toBe(minStage);
    }
  });

  it('every line is one short American sentence that starts with I or We', () => {
    for (const { steps } of PICTURE_STORIES) {
      for (const { line } of steps) {
        expect(line).toMatch(/^(I|We) [a-z][A-Za-z ]*\.$/);
        expect(line.split(' ').length).toBeLessThanOrEqual(8);
        expect(line).not.toMatch(/\bhave a (bath|shower)\b/);
      }
    }
  });

  it('no two stories show the same pictures in the same order', () => {
    const keys = PICTURE_STORIES.map((s) => s.steps.map((step) => step.word).join('>'));
    expect(new Set(keys).size).toBe(keys.length);
  });
});
