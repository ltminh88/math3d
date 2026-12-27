// Stages 13 to 17: numbers to one hundred. The traps are the Vietnamese readings (mười lăm,
// hai mươi mốt, hai mươi tư), digits swapped, and a blank cell of the hundred chart.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { numberToVietnameseWords } from '../../numbers/number-words-vi';
import { grade1ItemForSkill } from '../grade1-item-for-skill';
import { renderGrade1Prompt } from '../grade1-words';

const SKILLS = [
  'g1-to-twenty',
  'g1-tens-and-ones',
  'g1-read-write-numbers',
  'g1-compare-order-100',
  'g1-hundred-chart',
] as const;

afterEach(() => setLanguage('vi'));

describe('numbers to one hundred', () => {
  it('asks stages 13 to 17, numbers never past one hundred', () => {
    for (const id of SKILLS)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 200; seed++) {
          const item = grade1ItemForSkill(id, mulberry32(seed), tier);
          const story = renderGrade1Prompt(item.story);
          expect(story, `${id} ${tier} ${seed}`).not.toContain('undefined');
          for (const step of item.steps)
            if (step.kind === 'number') {
              expect(step.answer).toBeGreaterThanOrEqual(0);
              expect(step.answer).toBeLessThanOrEqual(100);
            }
        }
  });

  it('reads fifteen, twenty-one, twenty-four and fifty-five the Vietnamese way', () => {
    expect(numberToVietnameseWords(15)).toBe('mười lăm');
    expect(numberToVietnameseWords(21)).toBe('hai mươi mốt');
    expect(numberToVietnameseWords(24)).toBe('hai mươi tư');
    expect(numberToVietnameseWords(55)).toBe('năm mươi lăm');
    expect(numberToVietnameseWords(100)).toBe('một trăm');
  });

  it('splits a number into its tens and its ones, in that order', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const item = grade1ItemForSkill('g1-tens-and-ones', mulberry32(seed), 1);
      const [tens, ones] = item.steps;
      if (tens?.kind !== 'number' || ones?.kind !== 'number') throw new Error('two typed steps');
      expect(item.story.params?.n).toBe(tens.answer * 10 + ones.answer);
    }
  });

  it('never leaves the blank cell outside its piece of the chart', () => {
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 200; seed++) {
        const item = grade1ItemForSkill('g1-hundred-chart', mulberry32(seed), tier);
        if (item.scene?.kind !== 'g1-hundred-chart') throw new Error('chart scene');
        const { start, rows, columns, blank } = item.scene;
        expect(blank).toBeGreaterThanOrEqual(0);
        expect(blank).toBeLessThan(rows * columns);
        expect(start + Math.floor(blank / columns) * 10 + (blank % columns)).toBeLessThanOrEqual(
          100,
        );
        expect(columns).toBeLessThanOrEqual(5);
        expect(rows).toBeLessThanOrEqual(4);
      }
  });
});
