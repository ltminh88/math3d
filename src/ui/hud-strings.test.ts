// The XP line at the highest level, in both languages: it used to stay Vietnamese
// in English because the number in it kept the legacy translator from matching.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { thud } from './hud-strings';

afterEach(() => setLanguage('vi'));

describe('hud strings', () => {
  it('says the highest level in the chosen language', () => {
    setLanguage('vi');
    expect(thud('xpHighest', { xp: '700' })).toBe('700 XP · Cấp cao nhất');
    setLanguage('en');
    expect(thud('xpHighest', { xp: '700' })).toBe('700 XP · Highest level');
  });
});
