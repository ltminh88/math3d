// The thread is made longer and then cut. "How long is it in all?" could mean before or after the
// cut, and only the length before it is accepted, so the question has to say which one it wants.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { itemForSkill } from '../practice/item-for-skill';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { renderMeasurementPrompt } from './measurement-strings';

afterEach(() => setLanguage('vi'));

describe('the thread that is joined and then cut', () => {
  it.each([
    ['vi', /^Sau khi nối thêm, /],
    ['en', /^After joining, /],
  ] as const)('the first question names the moment it asks about (%s)', (lang, start) => {
    setLanguage(lang);
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const item = itemForSkill('meas-len-add-sub', mulberry32(seed), 2);
      if (item.story.key !== 'lenUnitExprMm') continue;
      seen++;
      const [first] = playableSteps(item);
      if (first?.kind !== 'number') throw new Error('the thread asks for a number');
      const { a, b } = item.story.params ?? {};
      expect(first.answer).toBe(Number(a) + Number(b));
      expect(renderMeasurementPrompt(first.prompt)).toMatch(start);
    }
    expect(seen).toBeGreaterThan(5);
  });
});
