// The doubled Look banks: Starter and units 1–6 hold 18 pattern sentences
// in each bank (units 7–12 join them in the next change).
import { describe, expect, it } from 'vitest';
import { LOOK_PATTERN_SENTENCES } from './look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCES,
  LOOK_STARTER_PATTERN_SENTENCES,
} from './look-patterns-questions';

describe('Look pattern counts', () => {
  it('Starter and units 1–6 have 18 sentences in each bank', () => {
    expect(LOOK_STARTER_PATTERN_SENTENCES).toHaveLength(18);
    for (let unit = 1; unit <= 6; unit++) {
      expect(LOOK_PATTERN_SENTENCES[unit], `patterns u${unit}`).toHaveLength(18);
      expect(LOOK_PATTERN_QUESTION_SENTENCES[unit], `questions u${unit}`).toHaveLength(18);
    }
  });
});
