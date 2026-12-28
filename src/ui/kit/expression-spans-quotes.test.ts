// A line may break on both sides of a piece that is held together. A quotation mark or a bracket
// that touches the piece goes along with it: "Which number is “" over "sixty-four”?" leaves the
// mark behind on the line above, and "”?" alone on the line below is no better.
import { describe, expect, it } from 'vitest';
import { splitExpressions } from './expression-spans';

const whole = (text: string) =>
  splitExpressions(text)
    .filter((part) => part.expr)
    .map((part) => part.text);

describe('marks that touch a piece', () => {
  it('takes the quotation marks and what follows them along', () => {
    expect(whole('Which number is “sixty-four”?')).toEqual(['“sixty-four”?']);
    expect(whole('Write the number “twenty-one”.')).toEqual(['“twenty-one”.']);
    expect(whole('An viết "6 + 2 = 9". Đúng hay sai?')).toEqual(['"6 + 2 = 9".']);
  });

  it('takes a bracket along on the side where there is one', () => {
    expect(whole('Quãng đường (tính cả 5 km) là bao nhiêu?')).toEqual(['5 km)']);
    expect(whole('Chiều dài (12 cm lúc đầu) tăng thêm.')).toEqual(['(12 cm']);
    expect(whole('Một đoạn dây (12 cm), rồi cắt.')).toEqual(['(12 cm),']);
  });

  it('leaves words in quotation marks, and marks that stand apart, as they are', () => {
    expect(whole('Số nào đọc là “sáu mươi tư”?')).toEqual([]);
    expect(whole('“Bằng nhau” là 5 + 3 = 8 nhé.')).toEqual(['5 + 3 = 8']);
  });

  it('loses nothing of the text', () => {
    for (const text of ['Which number is “sixty-four”?', '(12 cm), “6 + 2 = 8”! (xem 5 km)'])
      expect(
        splitExpressions(text)
          .map((part) => part.text)
          .join(''),
      ).toBe(text);
  });
});
