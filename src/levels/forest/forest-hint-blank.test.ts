import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { hintText } from './forest-hints';
import type { ForestRound, RoundKind } from './forest-round-flow';
import { forestStrings } from './forest-strings';

const ts = forestStrings(defineStrings);
const round = (kind: RoundKind, dividend = 30, divisor = 3): ForestRound => ({
  kind,
  factKey: `div:${dividend}/${divisor}`,
  dividend,
  divisor,
  quotient: dividend / divisor,
});
afterEach(() => setLanguage('vi'));

describe('forest hints for the blank being filled', () => {
  it('skip counting stops before the dividend, vi and en', () => {
    setLanguage('vi');
    expect(hintText(ts, 3, round('family'))).toBe('Đếm thêm 3: 3, 6, 9, 12, …');
    expect(hintText(ts, 3, round('share', 12, 3))).toBe('Đếm thêm 3: 3, 6, 9, …');
    expect(hintText(ts, 3, round('pack', 6, 3))).toBe('Đếm thêm 3: 3, …');
    setLanguage('en');
    expect(hintText(ts, 3, round('family'))).toBe('Count by 3: 3, 6, 9, 12, …');
  });

  it('rung 4 asks for the blank on screen, not always the quotient', () => {
    setLanguage('vi');
    const family = round('family');
    expect(hintText(ts, 4, family, 0)).toBe('Nhớ phép nhân nhé: 3 × 10 = ?');
    expect(hintText(ts, 4, family, 1)).toBe('Nhớ phép nhân nhé: 10 × 3 = ?');
    expect(hintText(ts, 4, family, 2)).toBe('Nhớ phép nhân nhé: ? × 3 = 30');
    expect(hintText(ts, 4, family, 3)).toBe('Nhớ phép nhân nhé: ? × 10 = 30');
    expect(hintText(ts, 4, round('share'))).toBe('Nhớ phép nhân nhé: ? × 3 = 30');
    expect(hintText(ts, 4, round('pack'))).toBe('Nhớ phép nhân nhé: ? × 3 = 30');
    setLanguage('en');
    expect(hintText(ts, 4, family, 0)).toBe('Think multiplication: 3 × 10 = ?');
    expect(hintText(ts, 4, family, 3)).toBe('Think multiplication: ? × 10 = 30');
  });

  it('every rung fits 79 characters and differs from the rung before', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const kind of ['share', 'pack', 'family'] as const)
        for (let blank = 0; blank < 4; blank++) {
          const texts = ([1, 2, 3, 4] as const).map((rung) =>
            hintText(ts, rung, round(kind, 90, 9), blank),
          );
          for (const text of texts) expect(text.length, text).toBeLessThanOrEqual(79);
          for (let i = 1; i < texts.length; i++) expect(texts[i]).not.toBe(texts[i - 1]);
        }
    }
  });
});
