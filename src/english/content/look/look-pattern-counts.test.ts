// The doubled Look banks: at least 18 pattern sentences in each. The stages that drill one bank
// almost alone hold more, so a run rarely brings back a sentence of the last ones.
import { describe, expect, it } from 'vitest';
import { LOOK_PATTERN_SENTENCES } from './look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCES,
  LOOK_STARTER_PATTERN_SENTENCES,
} from './look-patterns-questions';

describe('Look pattern counts', () => {
  it('units 1–12 have 18 or more sentences in each bank', () => {
    for (let unit = 1; unit <= 12; unit++) {
      const more = { 1: 28 }[unit] ?? 18;
      const moreQuestions = { 12: 21 }[unit] ?? 18;
      expect(LOOK_PATTERN_SENTENCES[unit], `patterns u${unit}`).toHaveLength(more);
      expect(LOOK_PATTERN_QUESTION_SENTENCES[unit], `questions u${unit}`).toHaveLength(
        moreQuestions,
      );
    }
  });

  it('the Starter asks how you are, how old you are and what color it is', () => {
    const asked = Map.groupBy(LOOK_STARTER_PATTERN_SENTENCES, (s) => s.question);
    expect([...asked].map(([question, sentences]) => [question, sentences.length])).toEqual([
      ['How are you?', 13],
      ['How old are you?', 13],
      ['What color is it?', 7],
    ]);
  });
});
