// The floating coin pops over a solved answer read "coins" in English: the
// daily table item, the daily English item (E coins) and the bridge quiz praise
// line. Vietnamese keeps its exact wording.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { setLegacyLanguage, translateLongText } from '../i18n/legacy-translator';
import { coinsPopText, englishCoinsPopText } from '../learning/scoring';

afterEach(() => {
  setLanguage('vi');
  setLegacyLanguage('vi');
});

describe('coin reward pops', () => {
  it('read "coins" in English', () => {
    setLanguage('en');
    expect(coinsPopText(5)).toBe('+5 coins');
    expect(coinsPopText(2)).toBe('+2 coins');
    expect(englishCoinsPopText(5)).toBe('+5 English coins');
    expect(englishCoinsPopText(2)).toBe('+2 English coins');
  });

  it('keep the Vietnamese wording', () => {
    setLanguage('vi');
    expect(coinsPopText(5)).toBe('+5 xu');
    expect(coinsPopText(2)).toBe('+2 xu');
    expect(englishCoinsPopText(5)).toBe('+5 xu tiếng Anh');
    expect(englishCoinsPopText(2)).toBe('+2 xu tiếng Anh');
  });

  it('the bridge quiz praise line reads "coins" in English', () => {
    setLegacyLanguage('en');
    const line = translateLongText('✓ Chính xác! 3 × 4 = 12. +10 XP · +5 xu · Combo 3!');
    expect(line).toBe('✓ Correct! 3 × 4 = 12. +10 XP · +5 coins · Combo 3!');
  });
});
