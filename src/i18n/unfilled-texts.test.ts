// A text shown without one of its values still has the braces in it, and a
// child reads "1/{n} ... {count}". Test builds must notice every such text;
// the setup file then fails the unit test that showed it.
import { afterEach, describe, expect, test, vi } from 'vitest';
import { defineStrings, setLanguage } from './i18n';

const demo = defineStrings('unfilledDemo', {
  vi: { parts: 'Chia {count} cái bánh thành {n} phần', plain: 'Bạn thử lại nhé' },
  en: { parts: 'Share {count} cakes into {n} parts', plain: 'Try again' },
});

const recorded = (): string[] => [
  ...((globalThis as { __unfilledTexts?: Set<string> }).__unfilledTexts ?? []),
];
const forget = (): void => {
  (globalThis as { __unfilledTexts?: Set<string> }).__unfilledTexts?.clear();
};

describe('unfilled texts', () => {
  afterEach(() => {
    forget();
    setLanguage('vi');
    vi.unstubAllGlobals();
  });

  test('records a text shown with no values, or with one missing', () => {
    demo('parts');
    expect(recorded()).toEqual(['unfilledDemo.parts']);
    forget();
    demo('parts', { count: 8 });
    expect(recorded()).toEqual(['unfilledDemo.parts']);
    forget();
    setLanguage('en');
    demo('parts', { n: 2 });
    expect(recorded()).toEqual(['unfilledDemo.parts']);
  });

  test('records nothing for a filled text or one without values', () => {
    expect(demo('parts', { count: 8, n: 2 })).toBe('Chia 8 cái bánh thành 2 phần');
    demo('plain');
    expect(recorded()).toEqual([]);
  });

  test('reports a page error where the browser has one, and still returns the text', () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    expect(demo('parts', { n: 2 })).toBe('Chia {count} cái bánh thành 2 phần');
    expect(reportError).toHaveBeenCalledTimes(1);
    expect(String(reportError.mock.calls[0]?.[0])).toContain('unfilledDemo.parts');
  });
});
