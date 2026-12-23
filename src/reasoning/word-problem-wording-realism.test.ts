// The wording of the reasoning word problems reads like a teacher wrote it, in vi and en:
// a family eats food (only food, and not too much of it); two classes pool their things and
// share them among groups; the add frames ask what the children set out or packed; a second
// purchase or gift reads "Sau đó … lại … nữa"; a group has at least 3 children; the boxes
// story starts from the children; crayons are "cây bút sáp" and cakes "Số bánh". Every
// expectation is written by hand. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import {
  inLanguage,
  nounOf,
  num,
  STORY_SKILLS,
  sweep,
  textsOf,
  whereOf,
  withKeys,
} from './realism-sweep-test-helpers';
import type { ReasoningItem } from './reasoning-types';

/** The nouns, as each language renders them. */
const NOUNS: Readonly<Record<string, readonly [vi: string, en: string]>> = {
  'i:marble': ['viên bi', 'marbles'],
  'i:candy': ['cái kẹo', 'sweets'],
  'i:flower': ['bông hoa', 'flowers'],
  'i:book': ['quyển sách', 'books'],
  'i:apple': ['quả táo', 'apples'],
  'i:orange': ['quả cam', 'oranges'],
  'i:ball': ['quả bóng', 'balls'],
  'i:notebook': ['quyển vở', 'notebooks'],
  'i:pencil': ['cây bút chì', 'pencils'],
  'i:cake': ['cái bánh', 'cakes'],
  'i:banana': ['quả chuối', 'bananas'],
  'i:mango': ['quả xoài', 'mangoes'],
  'i:eraser': ['cục tẩy', 'erasers'],
  'i:crayon': ['cây bút sáp', 'crayons'],
  'i:chair': ['cái ghế', 'chairs'],
  'i:colouredPaper': ['tờ giấy màu', 'sheets of coloured paper'],
};
const FOOD = ['i:apple', 'i:orange', 'i:banana', 'i:mango', 'i:cake', 'i:candy'];

const vi = (item: ReasoningItem): string[] => inLanguage('vi', () => textsOf(item));
const en = (item: ReasoningItem): string[] => inLanguage('en', () => textsOf(item));
const str = (item: ReasoningItem, key: string): string => String(item.story.params?.[key]);
const nounsOf = (item: ReasoningItem): readonly [string, string] =>
  NOUNS[nounOf(item)] ?? ['?', '?'];

/** The English noun after a count: singular for 1 ("1 mango", "1 sheet of coloured paper"). */
const enNoun = (count: number, noun: string): string =>
  count === 1
    ? noun
        .replace(/^sheets /, 'sheet ')
        .replace(/oes$/, 'o')
        .replace(/s$/, '')
    : noun;

describe('wording of the reasoning word problems', () => {
  it('a family eats food, at most 40 things (20 cakes)', () => {
    const meals = withKeys(['expr-from-story'], ['exprStoryEat', 'exprStoryBox']);
    expect(meals.length).toBeGreaterThan(1000);
    for (const item of meals) {
      const [n, p, e] = [num(item, 'n'), num(item, 'p'), num(item, 'e')];
      const [nounVi, nounEn] = nounsOf(item);
      const [bagVi, bagEn] = item.story.key === 'exprStoryEat' ? ['túi', 'bags'] : ['hộp', 'boxes'];
      expect(FOOD, whereOf(item)).toContain(nounOf(item));
      expect(n * p, whereOf(item)).toBeLessThanOrEqual(nounOf(item) === 'i:cake' ? 20 : 40);
      expect(vi(item)[0]).toBe(
        `Mẹ mua ${n} ${bagVi}, mỗi ${bagVi} có ${p} ${nounVi}. Trong một tuần, cả nhà đã ăn ${e} ${nounVi}.`,
      );
      expect(en(item)[0]).toBe(
        `Mum buys ${n} ${enNoun(n, bagEn)} with ${p} ${enNoun(p, nounEn)} in each. In one week, the family eats ${e} ${enNoun(e, nounEn)}.`,
      );
    }
  });

  it('two classes pool their things and share them among groups, not "tổ"', () => {
    const shares = withKeys(['expr-from-story'], ['exprStoryShare']);
    expect(shares.length).toBeGreaterThan(500);
    for (const item of shares) {
      const [a, b, n] = [num(item, 'a'), num(item, 'b'), num(item, 'n')];
      const [nounVi, nounEn] = nounsOf(item);
      expect(vi(item)[0]).toBe(
        `Lớp 3A có ${a} ${nounVi}, lớp 3B có ${b} ${nounVi}. Hai lớp gộp lại rồi chia đều cho ${n} nhóm.`,
      );
      expect(vi(item).at(-1)).toBe(`Mỗi nhóm được bao nhiêu ${nounVi}?`);
      expect(en(item)[0]).toBe(
        `Class 3A has ${a} ${nounEn} and class 3B has ${b} ${nounEn}. The two classes put them together and share them equally between ${n} groups.`,
      );
      expect(en(item).at(-1)).toBe(`How many ${nounEn} does each group get?`);
    }
  });

  it('the add frames ask how many chairs the two children set out', () => {
    const chairs = withKeys(['wp-times-then-add'], ['wpTimesThenAddChairs']);
    expect(chairs.length).toBeGreaterThan(500);
    for (const item of chairs) {
      expect(vi(item).at(-1)).toBe('Hỏi cả hai bạn kê được tất cả bao nhiêu cái ghế?');
      expect(en(item).at(-1)).toBe('How many chairs do they set out altogether?');
    }
  });

  it('the packing frames say what each child packed and ask how many they packed', () => {
    const packs = withKeys(
      ['wp-divide-then-add', 'wp-divide-then-sub'],
      ['wpDivideThenAddPack', 'wpDivideThenSubPack'],
    );
    expect(packs.length).toBeGreaterThan(1000);
    for (const item of packs) {
      const [who1, who2, n] = [str(item, 'who1'), str(item, 'who2'), num(item, 'n')];
      const [nounVi, nounEn] = nounsOf(item);
      expect(vi(item)[0]).toContain(
        `Số ${nounVi} ${who2} xếp được bằng số ${nounVi} của ${who1} giảm đi ${n} lần.`,
      );
      expect(en(item)[0]).toContain(`${who2} packs ${who1}’s number of ${nounEn} divided by ${n}.`);
      if (item.story.key !== 'wpDivideThenAddPack') continue;
      expect(vi(item).at(-1)).toBe(`Hỏi cả hai bạn xếp được tất cả bao nhiêu ${nounVi}?`);
      expect(en(item).at(-1)).toBe(`How many ${nounEn} do they pack altogether?`);
    }
  });

  it('cakes a child makes are counted as "Số bánh", not "Số cái bánh"', () => {
    const makes = withKeys(
      ['wp-divide-then-add', 'wp-divide-then-sub'],
      ['wpDivideThenAddMake', 'wpDivideThenSubMake'],
    );
    expect(makes.length).toBeGreaterThan(1000);
    for (const item of makes) {
      const [who1, who2, n] = [str(item, 'who1'), str(item, 'who2'), num(item, 'n')];
      expect(vi(item)[0]).toContain(
        `Số bánh của ${who2} bằng số bánh của ${who1} giảm đi ${n} lần.`,
      );
      expect(vi(item)[0], whereOf(item)).not.toMatch(/[Ss]ố cái bánh/);
    }
  });

  it('the second purchase or gift of a two-blank story reads "Sau đó … lại … nữa"', () => {
    const twice = withKeys(
      ['expr-choose-sign'],
      ['chooseSignTwoStoryAddAdd', 'chooseSignTwoStorySubSub'],
    );
    expect(twice.length).toBeGreaterThan(50);
    for (const item of twice) {
      const [who, z] = [str(item, 'who'), num(item, 'z')];
      const [nounVi, nounEn] = nounsOf(item);
      const buys = item.story.key.endsWith('AddAdd');
      expect(vi(item)[0]).toContain(
        `Sau đó bạn ${who} lại ${buys ? 'mua thêm' : 'cho đi'} ${z} ${nounVi} nữa.`,
      );
      expect(en(item)[0]).toContain(
        `Later, ${who} ${buys ? 'buys' : 'gives away'} another ${z} ${nounEn}.`,
      );
    }
  });

  it('a whole group has at least 3 children', () => {
    const groups = withKeys(['expr-choose-sign'], ['chooseSignTwoStoryMulMul']);
    expect(groups.length).toBeGreaterThan(50);
    for (const item of groups) expect(num(item, 'z'), whereOf(item)).toBeGreaterThanOrEqual(3);
  });

  it('the shared boxes story starts from the two children', () => {
    const sums = withKeys(['unknown-mul-div-wp'], ['unknownWpMulSum']);
    expect(sums.length).toBeGreaterThan(300);
    for (const item of sums) {
      const [who1, who2] = [str(item, 'who1'), str(item, 'who2')];
      const [a, b, n] = [num(item, 'a'), num(item, 'b'), num(item, 'n')];
      const [nounVi, nounEn] = nounsOf(item);
      expect(vi(item)[0]).toBe(
        `${who1} có ${a} ${nounVi}, ${who2} có ${b} ${nounVi}. Hai bạn gộp lại rồi xếp đều vào các hộp, mỗi hộp ${n} ${nounVi}.`,
      );
      expect(en(item)[0]).toBe(
        `${who1} has ${a} ${enNoun(a, nounEn)} and ${who2} has ${b} ${enNoun(b, nounEn)}. They pack them together into equal boxes with ${n} ${enNoun(n, nounEn)} in each box.`,
      );
    }
  });

  it('crayons are "cây bút sáp"', () => {
    let crayons = 0;
    for (const id of STORY_SKILLS)
      for (const item of sweep(id)) {
        const text = vi(item).join(' | ');
        expect(text, whereOf(item)).not.toMatch(/(?<!cây )bút sáp/);
        if (nounOf(item) !== 'i:crayon') continue;
        crayons++;
        expect(text, whereOf(item)).toContain('cây bút sáp');
      }
    expect(crayons).toBeGreaterThan(500);
  });
});
