// "Chọn dấu thay cho dấu ?" used to leave its question mark alone on the last
// line. The last two words of a sentence that ends in a lone mark or an empty
// box now travel together.
import { describe, expect, it } from 'vitest';
import { splitExpressions } from './expression-spans';

const exprs = (text: string) =>
  splitExpressions(text)
    .filter((part) => part.expr)
    .map((part) => part.text);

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
