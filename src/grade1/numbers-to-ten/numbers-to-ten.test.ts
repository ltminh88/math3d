// Stages 1 to 6 as a child meets them: wrong answers are a child's own slips (one missed, one
// counted twice, 6 read as 9), the sign buttons always stand in one order, and a button with
// words carries a sign a child who cannot read yet can find.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { renderGrade1Prompt } from '../grade1-words';
import { NUMBERS_TO_TEN_GENERATORS } from './numbers-to-ten-generators';

const items = (id: string, tier: 1 | 2 | 3, seeds = 200) =>
  Array.from({ length: seeds }, (_, i) =>
    NUMBERS_TO_TEN_GENERATORS[id]?.(mulberry32(i + 1), tier),
  ).filter((item) => item !== undefined);

describe('numbers to ten', () => {
  it('asks every stage from 1 to 6', () => {
    expect(Object.keys(NUMBERS_TO_TEN_GENERATORS).sort()).toEqual([
      'g1-count-to-10',
      'g1-count-to-5',
      'g1-how-many-and',
      'g1-more-less',
      'g1-number-sequence',
      'g1-signs',
    ]);
  });

  it('offers slips beside the answer, and 9 beside 6', () => {
    for (const id of ['g1-count-to-10', 'g1-how-many-and'])
      for (const tier of [1, 2] as const)
        for (const item of items(id, tier)) {
          const step = item.steps[0];
          if (step?.kind !== 'choice') continue;
          const labels = step.options.map((o) => Number(renderGrade1Prompt(o.label)));
          if (labels.some((n) => Number.isNaN(n))) continue;
          const right = labels[step.options.findIndex((o) => o.correct)] as number;
          for (const label of labels) {
            expect(label).toBeGreaterThanOrEqual(0);
            expect(label).toBeLessThanOrEqual(10);
            if (label !== right)
              expect(
                Math.abs(label - right) <= 2 ||
                  (right === 6 && label === 9) ||
                  (right === 9 && label === 6) ||
                  right === 0 ||
                  right === 10,
                `${id} ${right} beside ${label}`,
              ).toBe(true);
          }
        }
  });

  it('keeps the signs in one order and puts a sign on word buttons', () => {
    setLanguage('vi');
    for (const item of items('g1-signs', 1)) {
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      expect(step.options.map((o) => renderGrade1Prompt(o.label))).toEqual(['>', '<', '=']);
    }
    for (const item of items('g1-more-less', 1)) {
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      expect(step.options.map((o) => renderGrade1Prompt(o.label))).toEqual([
        '▲ Hàng trên',
        '▼ Hàng dưới',
        '= Bằng nhau',
      ]);
    }
  });

  it('choose-the-picture: exactly one picture holds the number asked for', () => {
    let seen = 0;
    for (const tier of [2, 3] as const)
      for (const item of items('g1-count-to-10', tier, 400)) {
        if (item.story.key !== 'whichPictureHas') continue;
        seen++;
        const step = item.steps[0];
        if (step?.kind !== 'choice') throw new Error('choose picture is not a choice');
        const asked = item.story.params?.count as number;
        const counts = step.options.map(
          (o) =>
            [...new Intl.Segmenter().segment(renderGrade1Prompt(o.label))].filter(
              ({ segment }) => segment !== ' ' && segment !== '\n',
            ).length,
        );
        for (const count of counts) {
          expect(count).toBeGreaterThanOrEqual(1);
          expect(count).toBeLessThanOrEqual(10);
        }
        expect(counts.filter((count) => count === asked)).toHaveLength(1);
        expect(step.options[counts.indexOf(asked)]?.correct).toBe(true);
      }
    expect(seen).toBeGreaterThan(50);
  });

  it('never asks for the number before zero', () => {
    for (const tier of [1, 2, 3] as const)
      for (const item of items('g1-number-sequence', tier))
        for (const step of item.steps) {
          if (step.kind === 'number') {
            expect(step.answer).toBeGreaterThanOrEqual(0);
            expect(step.answer).toBeLessThanOrEqual(10);
          }
          if (step.kind === 'order') {
            const tiles = step.tiles.map((tile) => Number(renderGrade1Prompt(tile)));
            expect(new Set(tiles).size).toBe(tiles.length);
            expect([...step.answer].sort()).toEqual(tiles.map((_, i) => i));
          }
        }
  });
});
