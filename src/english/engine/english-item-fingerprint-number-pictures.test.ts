// Number-pictures identity (review nit N2): one picture story is one question,
// whether the board shows its lines or the "First …, then …" description.
import { describe, expect, it } from 'vitest';
import { PICTURE_STORIES } from '../content/look-wb/look-wb-picture-stories';
import type { EnglishItem } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import { describedOrder } from './items/number-pictures-item';

const boardOf = (lines: readonly string[], n: number): EnglishItem => ({
  kind: 'number-pictures',
  skillId: 'en-lwb-picture-order',
  source: 'own',
  lines,
  pictures: Array.from({ length: n }, (_, i) => `p${i}`),
  order: Array.from({ length: n }, (_, i) => i),
});

describe('englishItemFingerprint: number-pictures keys by story', () => {
  it.each(PICTURE_STORIES.map((s, i) => [i, s] as const))(
    'story %i: the lines form and the described form share one fingerprint',
    (_i, story) => {
      const lines = story.steps.map((step) => step.line);
      const n = story.steps.length;
      expect(englishItemFingerprint(boardOf(describedOrder(story.steps), n))).toBe(
        englishItemFingerprint(boardOf(lines, n)),
      );
    },
  );

  it('different stories keep different fingerprints', () => {
    const fps = PICTURE_STORIES.map((story) =>
      englishItemFingerprint(
        boardOf(
          story.steps.map((step) => step.line),
          story.steps.length,
        ),
      ),
    );
    expect(new Set(fps).size).toBe(PICTURE_STORIES.length);
  });

  it('a "We" story matches its described form too', () => {
    const steps = [
      { word: 'a', line: 'We get up.' },
      { word: 'b', line: 'We eat.' },
      { word: 'c', line: 'We go to school.' },
    ];
    expect(englishItemFingerprint(boardOf(describedOrder(steps), 3))).toBe(
      englishItemFingerprint(boardOf(['We get up.', 'We eat.', 'We go to school.'], 3)),
    );
  });
});
