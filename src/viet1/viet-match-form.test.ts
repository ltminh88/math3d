// The matching question of stage 2: three words to join to three pictures. Every
// picture, by every name it can be called, fits exactly one word on the left, and at
// least two of the three words are near each other, so the child must read them.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { matchRhymePicture, matchWordPicture } from './viet-match-form';
import { headOf, soundAlike } from './viet-pick';
import { renderVietPrompt } from './viet-strings';
import { items } from './viet-test-sweep';
import { wordsUpTo } from './words';

const NAMES_BY_PICTURE = new Map<string, Set<string>>();
for (const entry of wordsUpTo(2)) {
  if (!entry.picture) continue;
  const names = NAMES_BY_PICTURE.get(entry.picture) ?? new Set<string>();
  names.add(entry.word);
  for (const also of entry.alsoCalled ?? []) names.add(also);
  NAMES_BY_PICTURE.set(entry.picture, names);
}

const near = (a: string, b: string): boolean => {
  const left = headOf(a);
  const right = headOf(b);
  return Boolean(left && right && (left.initial === right.initial || left.rhyme === right.rhyme));
};

describe('the matching question of stage 2', () => {
  it('stands at tier 1 with three pairs, a near pair, and one fit per picture', () => {
    const drawn = items(2, 1, true).filter((item) => item.kind === 'match');
    expect(drawn.length).toBeGreaterThan(200);
    for (const item of drawn) {
      const step = item.steps[0];
      expect(step?.kind).toBe('match');
      if (step?.kind !== 'match') continue;
      const left = step.left.map((card) => renderVietPrompt(card));
      const right = step.right.map((option) => renderVietPrompt(option.label));
      expect(left).toHaveLength(3);
      expect(new Set(left).size).toBe(3);
      expect(new Set(right).size).toBe(3);
      // Only emoji pictures on the right, never a word.
      for (const picture of right) expect(picture).not.toMatch(/\p{L}/u);
      expect([...step.pairs].sort()).toEqual([0, 1, 2]);
      // What only stands on the cards is in the story params.
      expect(
        String(item.story.params?.words ?? '')
          .split(', ')
          .sort(),
      ).toEqual([...left].sort());
      // At least two of the three words are near.
      expect(
        near(left[0] as string, left[1] as string) ||
          near(left[0] as string, left[2] as string) ||
          near(left[1] as string, left[2] as string),
        left.join(' / '),
      ).toBe(true);
      left.forEach((word, at) => {
        const picture = right[step.pairs[at] as number] as string;
        const names = NAMES_BY_PICTURE.get(picture) ?? new Set<string>();
        expect(names.has(word), `${word} = ${picture}`).toBe(true);
        // No other word on the left names this picture.
        for (const other of left)
          if (other !== word)
            expect(names.has(other), `${other} also names ${picture}`).toBe(false);
      });
    }
  });

  it('never deals a drawn svg: picture on the right', () => {
    for (let seed = 0; seed < 500; seed++) {
      const item = matchWordPicture(mulberry32(seed * 7 + 6), 6, 1);
      const step = item.steps[0];
      if (step?.kind !== 'match') continue;
      for (const option of step.right) expect(renderVietPrompt(option.label)).not.toMatch(/^svg:/);
    }
  });

  it('never stands two rhyme cards that read the same in the south (hỏi beside ngã)', () => {
    // Seeds 2270, 2356 and 2732 of stage 6 tier 1 once dealt ủ/ũ, ỗ/ổ and ổ/ỗ together.
    for (let seed = 0; seed < 6000; seed++) {
      const item = matchRhymePicture(mulberry32(seed), 6, 1);
      const step = item.steps[0];
      if (step?.kind !== 'match') continue;
      const left = step.left.map((card) => renderVietPrompt(card));
      for (let i = 0; i < left.length; i++)
        for (let j = i + 1; j < left.length; j++)
          expect(
            soundAlike(left[i] as string, left[j] as string),
            `${seed}: ${left.join('/')}`,
          ).toBe(false);
    }
  });

  it('is drawn the same from the same seed', () => {
    const one = items(2, 1, true, 50).map((item) => item.kind);
    const two = items(2, 1, true, 50).map((item) => item.kind);
    expect(two).toEqual(one);
    expect(mulberry32(1)()).toBeGreaterThanOrEqual(0);
  });
});
