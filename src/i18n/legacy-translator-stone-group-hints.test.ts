import { afterEach, describe, expect, it, vi } from 'vitest';

// The multiplication hint ladder (count the groups, worked answer) and the stone
// groups' aria-label, as the bridge quiz and the daily / lesson hints send them
// through translateLongText. The language is read once at module evaluation,
// so each case imports a fresh module.
const VIETNAMESE_LETTER = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

async function loadTranslator(lang: 'vi' | 'en') {
  vi.resetModules();
  const data = new Map(lang === 'en' ? [['aigame3d_language', 'en']] : []);
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
  return import('./legacy-translator');
}

afterEach(() => vi.unstubAllGlobals());

const groupsDiv = (a: number, b: number) =>
  `<div class="stone-groups" aria-label="${a} nhóm, mỗi nhóm có ${b} viên đá"><div class="stone-group"><i></i></div></div>`;

const cases: [string, string][] = [
  [
    'Có 3 nhóm, mỗi nhóm 4 viên đá. Hãy đếm từng nhóm nhé!',
    'There are 3 groups of 4 stones. Count each group!',
  ],
  [
    'Có 2 nhóm, mỗi nhóm 1 viên đá. Hãy đếm từng nhóm nhé!',
    'There are 2 groups of 1 stone. Count each group!',
  ],
  [
    'Có 1 nhóm, mỗi nhóm 5 viên đá. Hãy đếm từng nhóm nhé!',
    'There is 1 group of 5 stones. Count each group!',
  ],
  [
    '3 nhóm, mỗi nhóm 4 viên đá: 3 × 4 = 12. Mình cùng thử lại nhé!',
    "3 groups of 4 stones: 3 × 4 = 12. Let's try again!",
  ],
  [
    '1 nhóm, mỗi nhóm 1 viên đá: 1 × 1 = 1. Mình cùng thử lại nhé!',
    "1 group of 1 stone: 1 × 1 = 1. Let's try again!",
  ],
  [
    `<p>Cộng các nhóm lại: 4 + 4 + 4 = ?</p>${groupsDiv(3, 4)}`,
    '<p>Add the groups: 4 + 4 + 4 = ?</p><div class="stone-groups" aria-label="3 groups of 4 stones"><div class="stone-group"><i></i></div></div>',
  ],
  [
    `<p>Có 10 nhóm, mỗi nhóm 1 viên đá. Hãy đếm từng nhóm nhé!</p>${groupsDiv(10, 1)}`,
    '<p>There are 10 groups of 1 stone. Count each group!</p><div class="stone-groups" aria-label="10 groups of 1 stone"><div class="stone-group"><i></i></div></div>',
  ],
];

describe('stone-group hints in English', () => {
  it('translates count-the-groups, the worked answer and the aria-label fully', async () => {
    const t = await loadTranslator('en');
    expect(t.getLegacyLanguage()).toBe('en');
    for (const [vi, en] of cases) {
      const out = t.translateLongText(vi);
      expect(out).toBe(en);
      expect(out).not.toMatch(VIETNAMESE_LETTER);
    }
  });

  it('leaves look-alike text outside these sentences untouched', async () => {
    const t = await loadTranslator('en');
    const story = 'Có 4 nhóm, mỗi nhóm 3 viên đá.';
    expect(t.translateLongText(story)).toBe('Có 4 nhóm, mỗi nhóm 3 stones.');
    const label = '3 nhóm, mỗi nhóm có 4 viên đá';
    expect(t.translateLongText(label)).toBe('3 nhóm, mỗi nhóm có 4 stones');
  });
});

describe('stone-group hints in Vietnamese', () => {
  it('stay byte-identical', async () => {
    const t = await loadTranslator('vi');
    expect(t.getLegacyLanguage()).toBe('vi');
    for (const [vi] of cases) expect(t.translateLongText(vi)).toBe(vi);
  });
});
