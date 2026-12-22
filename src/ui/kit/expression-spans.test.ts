// An expression that fits on one line must move to the next line whole, not
// split across two: "(21 + 2) × 4 − 86" broken after "× 4" reads as a second
// sum. The helper wraps each expression (and a short number with its unit)
// in an inline-block span capped at the column width, so a longer one still
// wraps inside itself. The visible text never changes.
import { describe, expect, it } from 'vitest';
import { setExpressionText, splitExpressions } from './expression-spans';

const exprs = (text: string) =>
  splitExpressions(text)
    .filter((part) => part.expr)
    .map((part) => part.text);

describe('splitExpressions', () => {
  it('keeps the whole text, character for character', () => {
    for (const text of [
      'Tính giá trị của biểu thức: (34 + 15) × 2 − 52',
      'Điểm M nằm giữa hai điểm A và B. AM = 7 cm, MB = 7 cm.',
      'Bốn biểu thức: 28 − 3 × 2; 57 + 18 : 2; 75 − 32 : 8; 42 : 6 + 40.',
      'Không có phép tính nào ở đây.',
    ])
      expect(
        splitExpressions(text)
          .map((p) => p.text)
          .join(''),
      ).toBe(text);
  });

  it('wraps each expression whole, brackets and all', () => {
    expect(exprs('Tính: (21 + 2) × 4 − 86')).toEqual(['(21 + 2) × 4 − 86']);
    expect(exprs('Bốn biểu thức: 28 − 3 × 2; 57 + 18 : 2.')).toEqual([
      '28 − 3 × 2;',
      '57 + 18 : 2.',
    ]);
    expect(exprs('? × 5 = 21 + 35')).toEqual(['? × 5 = 21 + 35']);
  });

  it('keeps the punctuation right after an expression inside its span', () => {
    expect(exprs('Kết quả là 42 : 6 = 7. Đúng không?')).toEqual(['42 : 6 = 7.']);
    expect(exprs('Tính 31 + 5?')).toEqual(['31 + 5?']);
  });

  it('keeps a short number with its unit together', () => {
    expect(exprs('AM = 7 cm, MB = 10 cm.')).toEqual(['7 cm,', '10 cm.']);
    expect(exprs('Bao gạo nặng 2 kg và 500 g.')).toEqual(['2 kg', '500 g.']);
  });

  it('leaves plain numbers and words alone', () => {
    expect(exprs('Có 3 bạn và 12 quyển vở.')).toEqual([]);
    expect(exprs('Đồng hồ chỉ 7 giờ 30 phút.')).toEqual([]);
  });
});

describe('setExpressionText', () => {
  it('builds text nodes and capped inline-block spans, text unchanged', () => {
    const made: Array<{ tag: string; className: string; text: string }> = [];
    const doc = {
      createElement: (tag: string) => {
        const el = { tag, className: '', textContent: '' };
        made.push(el as never);
        return el;
      },
    };
    const children: Array<{ textContent: string } | string> = [];
    const host = {
      append: (...nodes: Array<{ textContent: string } | string>) => children.push(...nodes),
    };
    setExpressionText(host as never, 'Tính: (21 + 2) × 4 − 86 nhé', doc as never);
    expect(children.map((c) => (typeof c === 'string' ? c : c.textContent)).join('')).toBe(
      'Tính: (21 + 2) × 4 − 86 nhé',
    );
    expect(made).toEqual([
      { tag: 'span', className: 'kit-expr', textContent: '(21 + 2) × 4 − 86' },
    ]);
  });
});
