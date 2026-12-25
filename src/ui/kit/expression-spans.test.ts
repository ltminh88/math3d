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

describe('splitExpressions with grouped and missing-digit numbers', () => {
  const NNBSP = '\u202F';

  it('keeps a grouped number and a missing-digit number whole inside a sum', () => {
    expect(exprs(`4${NNBSP}345 + 2??7 = 6${NNBSP}942`)).toEqual([
      `4${NNBSP}345 + 2??7 = 6${NNBSP}942`,
    ]);
    expect(exprs(`So sánh: 4 + 7${NNBSP}000 + 400 + 50`)).toEqual([`4 + 7${NNBSP}000 + 400 + 50`]);
    expect(exprs('495 − 95 = 4?0')).toEqual(['495 − 95 = 4?0']);
    expect(exprs('69? + 1 = 700')).toEqual(['69? + 1 = 700']);
  });

  it('does not read a colon without a space before it as division', () => {
    expect(exprs('thay cho dấu ?: 419 × 2 = 8?8')).toEqual(['419 × 2 = 8?8']);
    expect(exprs('nhân 10: 1 m = 10 dm')).toEqual(['1 m = 10 dm']);
  });

  it('keeps an operand with its unit inside the sum', () => {
    expect(exprs('200 ml × 2 + 200 ml = ?')).toEqual(['200 ml × 2 + 200 ml = ?']);
    expect(exprs(`1 m = 10 dm = 100 cm = 1${NNBSP}000 mm.`)).toEqual([
      `1 m = 10 dm = 100 cm = 1${NNBSP}000 mm.`,
    ]);
    expect(exprs('Diện tích 24 dm² và cạnh 3 dm.')).toEqual(['24 dm²', '3 dm.']);
  });

  it('keeps a digital time whole without reading it as division', () => {
    expect(exprs('Đồng hồ chỉ 13:00 và 7:45.')).toEqual(['13:00', '7:45.']);
  });

  it('clears the host first, so a second hint replaces the first', () => {
    const children: Array<{ textContent: string } | string> = ['old hint'];
    const host = {
      append: (...nodes: Array<{ textContent: string } | string>) => children.push(...nodes),
      replaceChildren: () => children.splice(0),
    };
    const doc = {
      createElement: () => ({ className: '', textContent: '' }),
    };
    setExpressionText(host as never, 'Tính 31 + 5 nhé', doc as never);
    expect(children.map((c) => (typeof c === 'string' ? c : c.textContent)).join('')).toBe(
      'Tính 31 + 5 nhé',
    );
  });
});

describe('splitExpressions with comparison and blank boxes', () => {
  it('keeps a comparison blank between its two sides', () => {
    expect(exprs('Điền dấu thích hợp: 102 ☐ 944')).toEqual(['102 ☐ 944']);
    expect(exprs('So sánh: 761 ☐ 200 + 50 + 4')).toEqual(['761 ☐ 200 + 50 + 4']);
    expect(exprs('1 kg ☐ 750 g')).toEqual(['1 kg ☐ 750 g']);
    expect(exprs('Đúng hay sai: 102 < 944 và 3 × 4 > 10.')).toEqual(['102 < 944', '3 × 4 > 10.']);
  });

  it('keeps an empty box or dots as an operand', () => {
    expect(exprs('11 × □ = 55')).toEqual(['11 × □ = 55']);
    expect(exprs('1 giờ = … phút')).toEqual(['1 giờ = … phút']);
    expect(exprs('Điền số: □ + 24 = 60 nhé')).toEqual(['□ + 24 = 60']);
  });

  it('leaves a lone box and prose dots alone', () => {
    expect(exprs('Điền vào ô ☐ cho đúng nhé.')).toEqual([]);
    expect(exprs('Đồng hồ chỉ 7 giờ 30 phút.')).toEqual([]);
  });
});

describe('splitExpressions with a lone question mark or box at the end', () => {
  it('keeps the last two words together so the mark never drops alone', () => {
    expect(exprs('Chọn dấu thay cho dấu ?')).toEqual(['dấu ?']);
    expect(exprs('Điền dấu <, = hay > thay cho dấu ?')).toEqual(['dấu ?']);
    expect(exprs('Đếm 1 bước từ số ngay trước dấu ?.')).toEqual(['dấu ?.']);
    expect(exprs('Số cần điền vào ô □')).toEqual(['ô □']);
    expect(exprs('Điền số thích hợp vào □.')).toEqual(['vào □.']);
  });

  it('leaves a mark with words after it, and a normal question, alone', () => {
    expect(exprs('thay cho dấu ?: 419 × 2 = 8?8')).toEqual(['419 × 2 = 8?8']);
    expect(exprs('Số ở dấu ? thứ nhất là bao nhiêu?')).toEqual([]);
    expect(exprs('Điền vào ô ☐ cho đúng nhé.')).toEqual([]);
  });
});
