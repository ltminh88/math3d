// The color-by-text one-answer check pins exactly three colors and three
// things: a fourth color (or thing) must be reported, so dropping that
// length check turns this red instead of passing silently.
import { describe, expect, it } from 'vitest';
import type { ColorByTextItem } from '../../english-types';
import { oneAnswerProblems } from './look-wb-generated-item-checks';

const choice = (word: string, picture: string) => ({ word, picture });

const item = (over: Partial<ColorByTextItem>): ColorByTextItem => ({
  kind: 'color-by-text',
  skillId: 'en-lwb-color-by-text',
  source: 'own',
  sentence: 'The cat is red.',
  colors: [choice('red', '🟥'), choice('blue', '🟦'), choice('green', '🟩')],
  objects: [choice('cat', '🐱'), choice('dog', '🐶'), choice('bird', '🐦')],
  answerColor: 0,
  answerObject: 0,
  ...over,
});

describe('color-by-text one-answer check', () => {
  it('accepts exactly three colors and three things', () => {
    expect(oneAnswerProblems(item({}))).toEqual([]);
  });

  it('reports a fourth color', () => {
    const four = item({
      colors: [
        choice('red', '🟥'),
        choice('blue', '🟦'),
        choice('green', '🟩'),
        choice('yellow', '🟨'),
      ],
    });
    expect(oneAnswerProblems(four)).toContain('not exactly 3 colors');
  });

  it('reports a fourth thing', () => {
    const four = item({
      objects: [
        choice('cat', '🐱'),
        choice('dog', '🐶'),
        choice('bird', '🐦'),
        choice('fish', '🐠'),
      ],
    });
    expect(oneAnswerProblems(four)).toContain('not exactly 3 objects');
  });
});
