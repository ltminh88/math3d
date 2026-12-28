// A child who cannot read yet hears the answers too, when they are words: which button says
// "Thứ ba"? Numbers and signs are known by sight, and a row of them would only bury the question.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { wordsParam } from './grade1-block-words';
import { type Grade1Item, NO_PROMPT } from './grade1-item';
import { grade1ItemForSkill } from './grade1-item-for-skill';
import { questionAloud, stepAloud } from './question-aloud';

const choice = (...keys: string[]): ReasoningStep => ({
  kind: 'choice',
  prompt: NO_PROMPT,
  options: keys.map((key, i) => ({ id: key, label: { key }, correct: i === 0 })),
});
const item = (...steps: ReasoningStep[]): Grade1Item => ({
  skillId: 'g1-days-of-the-week',
  tier: 1,
  story: { key: 'rightAfter', params: { day: wordsParam('day0') } },
  steps,
  work: [],
  hints: [],
});

afterEach(() => setLanguage('vi'));

describe('the answers of a question read aloud', () => {
  it('come after the question, in the order of the buttons', () => {
    const asked = item(choice('pickDay1', 'pickDay0', 'pickDay6'));
    expect(questionAloud(asked, 0)).toBe(
      'Ngay sau thứ hai là thứ mấy? Thứ ba, Thứ hai hay Chủ nhật?',
    );
    setLanguage('en');
    expect(questionAloud(asked, 0)).toBe(
      'Which day comes right after Monday? Tuesday, Monday or Sunday?',
    );
  });

  it('are read for a later step as well', () => {
    const asked = item(choice('today', 'tomorrow'), choice('pickDay3', 'pickDay4'));
    expect(stepAloud(asked, 1)).toBe('Thứ năm hay Thứ sáu?');
  });

  it('are read without the sign that stands before a word', () => {
    const rows = item(choice('▲ Hàng trên', '▼ Hàng dưới', '= Bằng nhau'));
    expect(stepAloud(rows, 0)).toBe('Hàng trên, Hàng dưới hay Bằng nhau?');
  });

  it('stay unread where they are numbers or signs', () => {
    for (const id of ['g1-count-to-5', 'g1-compare-sums'])
      for (let seed = 1; seed <= 20; seed++) {
        const asked = grade1ItemForSkill(id, mulberry32(seed), 1);
        expect(stepAloud(asked, 0), `${id} ${seed}`).toBe('');
      }
  });
});
