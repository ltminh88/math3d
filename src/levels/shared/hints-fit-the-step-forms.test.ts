// Rung 2-3 sentences that used to restate the question, name the wrong picture or
// state a fact the step itself asks for, now fit the step the child is on.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';

const TIERS: readonly SkillTier[] = [1, 2, 3];

function find(
  id: string,
  pred: (item: PracticeItem, index: number) => boolean,
): { item: PracticeItem; index: number } {
  for (const tier of TIERS)
    for (let seed = 1; seed <= 400; seed++) {
      const item = itemForSkill(id, mulberry32(seed), tier);
      const index = playableSteps(item).findIndex((_, i) => pred(item, i));
      if (index >= 0) return { item, index };
    }
  throw new Error(`no ${id} item matches`);
}

const askIs =
  (ask: string) =>
  (item: PracticeItem, index: number): boolean =>
    playableSteps(item)[index]?.prompt.key === ask;

const hint = (id: string, rung: 2 | 3, pred: (item: PracticeItem, index: number) => boolean) => {
  const { item, index } = find(id, pred);
  return reasoningHint(item, rung, index);
};

afterEach(() => setLanguage('vi'));

describe('hints fit the step', () => {
  it('the first unknown step adds ones then tens when the part is a sum', () => {
    const partWith = (sign: string) => (item: PracticeItem, index: number) =>
      askIs('askPart')(item, index) &&
      String(playableSteps(item)[index]?.prompt.params?.text ?? '').includes(sign);
    expect(hint('unknown-add-sub', 3, partWith('×'))).toBe(
      'Tính phép tính này như bài tính nhẩm, từng bước một nhé.',
    );
    expect(hint('unknown-mul-div-wp', 3, partWith('+'))).toBe(
      'Cộng hàng đơn vị trước, rồi cộng hàng chục nhé.',
    );
  });

  it('choose-all, ordering last and comparing a sum name the next move', () => {
    expect(hint('choose-all-correct', 3, askIs('pickAllTrue'))).toBe(
      'Chạm mọi câu đúng, bỏ câu sai. Kiểm đủ bốn câu rồi mới bấm Xong.',
    );
    const lastOf = (story: string) => (item: PracticeItem, index: number) =>
      askIs('askLast')(item, index) && item.story.key === story;
    expect(hint('num-order-1000', 3, lastOf('orderAsc'))).toBe(
      'Số còn lại chưa dùng chính là số cuối cùng.',
    );
    expect(hint('num-order-1000', 3, lastOf('orderDesc'))).toBe(
      'Số còn lại chưa dùng chính là số cuối cùng.',
    );
    const sum = (item: PracticeItem, index: number) =>
      askIs('askCompare')(item, index) && item.story.key.endsWith('Expr');
    expect(hint('num-compare-1000', 3, sum)).toBe(
      'Gặp hàng đầu tiên khác nhau: chữ số nào lớn hơn thì số đó lớn hơn.',
    );
  });

  it('chance names "possible" too, and the bag hint counts colours first', () => {
    expect(hint('chance-bag', 2, () => true)).toBe(
      'Chắc chắn: luôn xảy ra. Có thể: lúc có lúc không. Không thể: không bao giờ.',
    );
    expect(hint('chance-dice', 2, () => true)).toContain('Có thể');
    expect(hint('chance-bag', 3, () => true)).toBe(
      'Trước hết, đếm xem trong túi mỗi màu có bao nhiêu nhé.',
    );
  });

  it('a unit change asks about the one relation it needs', () => {
    expect(hint('time-unit-convert', 2, () => true)).toContain(
      'một giờ có mấy phút, một ngày có mấy giờ?',
    );
    setLanguage('en');
    expect(hint('time-unit-convert', 2, () => true)).toContain(
      'how many minutes in an hour, how many hours in a day?',
    );
  });

  it('table most/least compare every number in the table', () => {
    expect(hint('table-max-min', 2, askIs('askLeast'))).toBe(
      'Ít nhất là số bé nhất; so tất cả các số trong bảng nhé.',
    );
    expect(hint('table-max-min', 2, askIs('askMost'))).toBe(
      'Nhiều nhất là số lớn nhất; so tất cả các số trong bảng nhé.',
    );
  });

  it('solids keep their valley definitions and edge readings', () => {
    expect(hint('geo-solid-identify', 2, askIs('askSolidName'))).toBe(
      'Khối lập phương có mọi cạnh bằng nhau, khối hộp chữ nhật thì không.',
    );
    expect(hint('geo-solid-identify', 3, askIs('pickAllCubes'))).toBe(
      'Đọc số đo các cạnh của từng khối: chúng bằng nhau hết hay có số khác?',
    );
    expect(hint('geo-solid-parts', 3, askIs('askFaces'))).toBe(
      'Đếm theo cặp nhé: trên và dưới, trước và sau, bên trái và bên phải.',
    );
  });

  it('a single Roman numeral is counted to, not listed', () => {
    const single = (item: PracticeItem) =>
      ['I', 'V', 'X'].includes(String(item.story.params?.roman));
    expect(hint('roman-to-number', 2, single)).toBe(
      'Nhớ lại mặt đồng hồ: các số La Mã đứng ở chỗ số mấy?',
    );
    expect(hint('roman-to-number', 3, single)).toBe(
      'Viết dãy số La Mã từ đầu, đếm tới số đề hỏi nhé.',
    );
  });

  it('the second sign of a story keeps the sign table', () => {
    const subDivSecond = (item: PracticeItem, index: number) =>
      item.story.key === 'chooseSignTwoStorySubDiv' && askIs('askSignSecond')(item, index);
    expect(hint('expr-choose-sign', 3, subDivSecond)).toBe(
      'Thêm là cộng, cho đi là trừ, gộp phần bằng nhau là nhân, chia đều là chia.',
    );
  });

  it('month lengths count knuckles; February gains a day in a leap year', () => {
    const month = (m: number) => (item: PracticeItem) => item.story.params?.m === m;
    expect(hint('months-days-count', 3, (item) => item.story.params?.m !== 2)).toBe(
      'Tháng Một ở chỗ lồi đầu tiên. Đếm hết tay thì quay lại chỗ lồi đầu nhé.',
    );
    expect(hint('months-days-count', 3, month(2))).toBe(
      'Lấy hai chữ số cuối của năm chia cho 4. Chia hết thì đó là năm nhuận.',
    );
  });

  it('the chain verdict compares with the answer given', () => {
    expect(hint('mul-chain-operators', 3, askIs('isNameTrue'))).toBe(
      'Tính lại rồi so với đáp án đã cho nhé.',
    );
    setLanguage('en');
    expect(hint('mul-chain-operators', 3, askIs('isNameTrue'))).toBe(
      'Work it out, then compare with the answer given.',
    );
  });
});
