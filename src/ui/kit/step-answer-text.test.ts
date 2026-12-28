// The tick line of a settled clock: a full hour is said in words, as the stage that asks for
// full hours says it; a clock with minutes keeps its digital time.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { answerText } from './step-answer-text';

const clock = (h: number, m: number, snapMinutes: 1 | 5 | 60): ReasoningStep => ({
  kind: 'set-clock',
  prompt: { key: 'ask' },
  h,
  m,
  snapMinutes,
});

afterEach(() => setLanguage('vi'));

describe('the answer a settled clock leaves behind', () => {
  it('says a full hour in words, in both languages', () => {
    expect(answerText(clock(11, 0, 60), () => '')).toBe('11 giờ');
    setLanguage('en');
    expect(answerText(clock(11, 0, 60), () => '')).toBe("11 o'clock");
  });

  it('keeps the digital time of a clock with minutes', () => {
    expect(answerText(clock(11, 0, 5), () => '')).toBe('11:00');
    expect(answerText(clock(11, 25, 5), () => '')).toBe('11:25');
    setLanguage('en');
    expect(answerText(clock(11, 25, 1), () => '')).toBe('11:25');
  });
});
