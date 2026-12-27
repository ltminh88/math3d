// What is read of a question: its story and what the step in hand asks, one sentence after the
// other. A key no table knows stands for itself, so these questions carry their own words.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { PromptRef, ReasoningItem, ReasoningStep } from '../reasoning/reasoning-types';
import { grade1ItemForSkill } from './grade1-item-for-skill';
import { questionAloud, stepAloud } from './question-aloud';

const words = (key: string): PromptRef => ({ key });
const asking = (story: string, ...steps: ReasoningStep[]): ReasoningItem => ({
  skillId: 'g1-of-this-test',
  tier: 1,
  story: words(story),
  steps,
  work: [],
});
const typed = (prompt: string, answer = 3): ReasoningStep => ({
  kind: 'number',
  prompt: words(prompt),
  answer,
});

afterEach(() => setLanguage('vi'));

describe('a question read aloud', () => {
  it('is its story when the only step has no words of its own', () => {
    const item = grade1ItemForSkill('g1-count-to-5', mulberry32(3), 1);
    expect(questionAloud(item, 0)).toMatch(/^Có mấy .+\?$/);
    expect(stepAloud(item, 0)).toBe('');
  });

  it('goes on with what the step in hand asks', () => {
    const item = asking(
      '34 gồm mấy chục và mấy đơn vị?',
      typed('Mấy chục?'),
      typed('Mấy đơn vị?', 4),
    );
    expect(questionAloud(item, 0)).toBe('34 gồm mấy chục và mấy đơn vị? Mấy chục?');
    expect(questionAloud(item, 1)).toBe('34 gồm mấy chục và mấy đơn vị? Mấy đơn vị?');
    expect(stepAloud(item, 1)).toBe('Mấy đơn vị?');
  });

  it('is the story alone once every step is answered', () => {
    const item = asking('Có mấy quả táo?', typed('Đếm nhé'));
    expect(questionAloud(item, 1)).toBe('Có mấy quả táo?');
    expect(stepAloud(item, 1)).toBe('');
  });

  it('ends each part, so that the voice takes a breath before the next', () => {
    const item = asking('Đặt tính 35 + 24', typed('Hàng đơn vị: 5 + 4 = ?', 9));
    expect(questionAloud(item, 0)).toBe('Đặt tính 35 cộng 24. Hàng đơn vị: 5 cộng 4 bằng mấy?');
  });

  it('says the signs of each part by itself, in the language of the game', () => {
    const item = asking('4 + 3 = ?', typed('4 + 3 = ?', 7));
    expect(questionAloud(item, 0)).toBe('4 cộng 3 bằng mấy? 4 cộng 3 bằng mấy?');
    setLanguage('en');
    expect(questionAloud(item, 0)).toBe('What is 4 plus 3? What is 4 plus 3?');
  });

  it('has the sentence that is right or wrong, and the question that corrects it', () => {
    const item = asking('', {
      kind: 'verdict',
      prompt: words('Đúng hay sai?'),
      statement: words('4 + 3 = 8'),
      answer: false,
      fix: { prompt: words('4 + 3 = ?'), answer: 7 },
    });
    expect(questionAloud(item, 0)).toBe('Đúng hay sai? 4 cộng 3 bằng 8.');
    expect(stepAloud(item, 1)).toBe('4 cộng 3 bằng mấy?');
  });
});
