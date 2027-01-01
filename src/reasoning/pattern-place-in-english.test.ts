// "What goes in place 5?" can be read as "what replaces the 5". English asks for a place in a row
// with an ordinal: "What is the 5th number?".
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { itemForSkill } from '../practice/item-for-skill';
import { renderPrompt } from './reasoning-render';

/** Every question about a missing number of a row, as the child reads it. */
function questions(): Set<string> {
  const asked = new Set<string>();
  for (const skill of ['pattern-add', 'pattern-sub'])
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 20; seed++)
        for (const step of itemForSkill(skill, mulberry32(seed), tier).steps)
          asked.add(renderPrompt(step.prompt));
  return asked;
}

afterEach(() => setLanguage('vi'));

describe('the place of a missing number', () => {
  it('is an ordinal in English', () => {
    setLanguage('en');
    expect([...questions()].sort()).toEqual([
      'What is the 3rd number?',
      'What is the 4th number?',
      'What is the 5th number?',
    ]);
  });

  it('is said the Vietnamese way in Vietnamese', () => {
    expect([...questions()].sort()).toEqual([
      'Số thứ 3 là số nào?',
      'Số thứ 4 là số nào?',
      'Số thứ 5 là số nào?',
    ]);
  });
});
