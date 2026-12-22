// The calendar questions read "What day of the week is the 2th?" in English: the ending was fixed.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { renderTimePrompt } from './time-strings';

afterEach(() => setLanguage('vi'));

describe('the day of the month in an English calendar question', () => {
  it('has the ending English gives it', () => {
    setLanguage('en');
    const asked = [1, 2, 3, 4, 11, 12, 13, 20, 21, 22, 23, 30, 31].map((d) =>
      renderTimePrompt({ key: 'askWeekday', params: { d } }),
    );
    expect(asked).toEqual(
      '1st 2nd 3rd 4th 11th 12th 13th 20th 21st 22nd 23rd 30th 31st'
        .split(' ')
        .map((day) => `What day of the week is the ${day}?`),
    );
    expect(renderTimePrompt({ key: 'askBetween', params: { d1: 2, d2: 23 } })).toBe(
      'How many days are there between the 2nd and the 23rd?',
    );
  });

  it('leaves the Vietnamese questions as they are', () => {
    expect(renderTimePrompt({ key: 'askWeekday', params: { d: 2 } })).toBe('Ngày 2 là thứ mấy?');
    expect(renderTimePrompt({ key: 'askBetween', params: { d1: 2, d2: 23 } })).toBe(
      'Ngày 2 và ngày 23 cách nhau bao nhiêu ngày?',
    );
  });
});
