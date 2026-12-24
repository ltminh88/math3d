// A line may break after any hyphen, and "6 xăng-ti-" over "mét" leaves another unit on the line
// below. So a word with hyphens moves to the next line whole, with the number before it, the way
// "6 cm" does. A remark made of such pieces has to be seen by the styles that ask whether there
// is a remark: Safari up to 26 sees text that fills an empty line, but not a span.
import { describe, expect, it } from 'vitest';
import { setExpressionText, splitExpressions } from './expression-spans';

const whole = (text: string) =>
  splitExpressions(text)
    .filter((part) => part.expr)
    .map((part) => part.text);

describe('a word with hyphens', () => {
  it('is one piece, and so is a number with a unit written that way', () => {
    expect(whole('Chu vi hình chữ nhật là bao nhiêu xăng-ti-mét?')).toEqual(['xăng-ti-mét?']);
    expect(whole('1 xăng-ti-mét bằng 10 mi-li-mét.')).toEqual(['1 xăng-ti-mét', '10 mi-li-mét.']);
    expect(whole('Cả xe chở 1\u202F500 ki-lô-gam gạo.')).toEqual(['1\u202F500 ki-lô-gam']);
    expect(whole('Take the cut-off part away.')).toEqual(['cut-off']);
  });

  it('is no reason to hold a dash and the words beside it together', () => {
    expect(whole('Đếm cây trong một hàng thôi nhé — đếm từ từ!')).toEqual([]);
    expect(whole('Lớp 3 - Tuần 5')).toEqual([]);
  });

  it('leaves a sum and the unit after it whole, each on its own', () => {
    expect(whole('Vậy 3 × 4 = 12 xăng-ti-mét nhé.')).toEqual(['3 × 4 = 12', 'xăng-ti-mét']);
  });
});

describe('a sentence with a sum', () => {
  it('holds a division together in English as well, where its sign is ÷', () => {
    expect(whole('Each side is 52 ÷ 4. Then work out side × side.')).toEqual(['52 ÷ 4.']);
    expect(whole('Think division: 48 ÷ 6 = ?')).toEqual(['48 ÷ 6 = ?']);
    expect(whole('Down the ladder ×10. Up it, ÷10.')).toEqual([]);
  });

  it('fills its line with the text before it puts the pieces there', () => {
    const steps: string[] = [];
    const host = {
      set textContent(text: string) {
        steps.push(`text: ${text}`);
      },
      replaceChildren: () => steps.push('emptied'),
      append: (piece: string | { textContent: string }) =>
        steps.push(typeof piece === 'string' ? `text: ${piece}` : `span: ${piece.textContent}`),
    };
    const doc = { createElement: () => ({ className: '', textContent: '' }) };
    setExpressionText(host as never, '3 × 4 = 12 nhé', doc as never, '');
    expect(steps).toEqual(['text: 3 × 4 = 12 nhé', 'emptied', 'span: 3 × 4 = 12', 'text:  nhé']);
  });
});
