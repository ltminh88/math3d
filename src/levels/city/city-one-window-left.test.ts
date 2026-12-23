// Six windows are five and one more: English names that last one in the singular.
import { afterEach, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { cityStrings } from './city-strings';

const ts = cityStrings(defineStrings);
afterEach(() => setLanguage('vi'));

it('one window is one window, not "1 windows"', () => {
  expect(ts('bandRestOne')).toBe('1 cửa sổ');
  setLanguage('en');
  expect(ts('bandRestOne')).toBe('1 window');
  expect(ts('bandRest', { n: 4 })).toBe('4 windows');
});
