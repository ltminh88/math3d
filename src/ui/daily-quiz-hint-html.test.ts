import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Question } from '../quiz/question-types';

// Daily practice and lesson review share this hint renderer. The language is
// read once when the translator module loads, so each case imports it fresh.
async function loadHints(lang: 'vi' | 'en') {
  vi.resetModules();
  const data = new Map(lang === 'en' ? [['aigame3d_language', 'en']] : []);
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
  return (await import('./daily-quiz-hint-html')).dailyQuizHintHtml;
}

afterEach(() => vi.unstubAllGlobals());

const base = { id: 'q', options: [], review: false };
const mul = { ...base, factKey: 'mul:3x4', a: 3, b: 4, answer: 12 } as Question;
const div = { ...base, factKey: 'div:12/3', a: 12, b: 3, answer: 4 } as Question;
const whichFact = { ...mul, form: 'which-fact' } as Question;
const compareSign = { ...mul, form: 'compare-sign', compareTo: 13 } as Question;

const textOf = (html: string) => /<p>(.*?)<\/p>/.exec(html)?.[1];

describe('daily / lesson hints in English', () => {
  it('translates the old multiplication hint the way the bridge quiz does', async () => {
    const hint = await loadHints('en');
    expect(textOf(hint(mul, 2))).toBe('Add the groups: 3 + 3 + 3 + 3 = ?');
    expect(hint(mul, 1)).toContain('aria-label="4 groups of 3 stones"');
  });

  it('translates the times-one rule at rung 2 when b is 1', async () => {
    const hint = await loadHints('en');
    const timesOne = { ...base, factKey: 'mul:7x1', a: 7, b: 1, answer: 7 } as Question;
    expect(textOf(hint(timesOne, 2))).toBe(
      '7 × 1 means 7 taken once. Taken just once, how much is it?',
    );
  });

  it('translates the which-fact and compare-sign hints', async () => {
    const hint = await loadHints('en');
    expect(hint(whichFact, 1)).toBe(
      '<p>Work out each expression! Pick the one that equals 12.</p>',
    );
    expect(hint(compareSign, 1)).toBe('<p>Work out 3 × 4 first, then compare it with 13!</p>');
  });

  it('translates every rung of the division hint', async () => {
    const hint = await loadHints('en');
    expect(textOf(hint(div, 1))).toBe(
      'Share 12 stones equally among 3 friends. How many stones does each friend get? Count each group!',
    );
    expect(textOf(hint(div, 2))).toBe('Skip count by 3: 3, 6, 9, 12… How many 3s did you count?');
    expect(textOf(hint(div, 3))).toBe("12 : 3 = 4. Let's try again!");
  });
});

describe('daily / lesson hints in Vietnamese', () => {
  it('stay exactly the Vietnamese text', async () => {
    const hint = await loadHints('vi');
    const groups = (n: number, per: number) =>
      `<div class="stone-groups" aria-label="${n} nhóm, mỗi nhóm có ${per} viên đá">${`<div class="stone-group">${'<i></i>'.repeat(per)}</div>`.repeat(n)}</div>`;
    expect(hint(mul, 1)).toBe(
      `<p>Có 4 nhóm, mỗi nhóm 3 viên đá. Hãy đếm từng nhóm nhé!</p>${groups(4, 3)}`,
    );
    expect(hint(mul, 2)).toBe(`<p>Cộng các nhóm lại: 3 + 3 + 3 + 3 = ?</p>${groups(4, 3)}`);
    expect(hint(whichFact, 2)).toBe(
      '<p>Tính cả ba phép rồi so với 12 nhé! Chỉ có một phép bằng 12 thôi.</p>',
    );
    expect(hint(compareSign, 1)).toBe('<p>Tính phép 3 × 4 trước, rồi so với 13 nhé!</p>');
    expect(hint(div, 1)).toBe(
      `<p>Chia 12 viên đá đều cho 3 bạn. Mỗi bạn được mấy viên? Đếm từng nhóm nhé!</p>${groups(3, 4)}`,
    );
    expect(hint(div, 2)).toBe('<p>Đếm thêm 3: 3, 6, 9, 12… Đếm xem có mấy lần 3?</p>');
    expect(hint(div, 3)).toBe('<p>12 : 3 = 4. Mình cùng thử lại nhé!</p>');
  });
});
