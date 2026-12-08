import { afterEach, describe, expect, it, vi } from 'vitest';

// The two new table-question forms have English hint rules in the legacy
// translator (SENTENCE_RULES in legacy-translator.ts); the frozen table
// itself is untouched. Same module-loading pattern as the golden test: the
// language is read once at module evaluation, so each case imports fresh.
function fakeStorage(initial: Record<string, string>) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

async function loadTranslator(storage: unknown) {
  vi.resetModules();
  vi.stubGlobal('localStorage', storage);
  return import('./legacy-translator');
}

afterEach(() => vi.unstubAllGlobals());

describe('new-form hints in English', () => {
  it('translates the which-fact and compare-sign hints', async () => {
    const t = await loadTranslator(fakeStorage({ aigame3d_language: 'en' }));
    expect(t.getLegacyLanguage()).toBe('en');
    const cases: [string, string][] = [
      [
        'Tính từng phép một nhé! Phép nào có kết quả bằng 24 thì chọn phép đó.',
        'Work out each expression! Pick the one that equals 24.',
      ],
      [
        'Tính cả ba phép rồi so với 24 nhé! Chỉ có một phép bằng 24 thôi.',
        'Work out all three expressions and compare them with 24! Only one equals 24.',
      ],
      [
        'Tính phép 6 × 4 trước, rồi so với 25 nhé!',
        'Work out 6 × 4 first, then compare it with 25!',
      ],
      [
        'Kết quả lớn hơn, nhỏ hơn hay bằng 25? Nhớ: dấu > là lớn hơn, dấu < là nhỏ hơn, dấu = là bằng nhau nhé!',
        'Is the result greater than, less than, or equal to 25? Remember: > means greater than, < means less than, and = means equal!',
      ],
    ];
    for (const [vi, en] of cases) expect(t.translateLongText(vi)).toBe(en);
  });

  it('leaves the hints untouched in Vietnamese', async () => {
    const t = await loadTranslator(fakeStorage({}));
    expect(t.getLegacyLanguage()).toBe('vi');
    const vi = 'Tính phép 6 × 4 trước, rồi so với 25 nhé!';
    expect(t.translateLongText(vi)).toBe(vi);
  });
});
