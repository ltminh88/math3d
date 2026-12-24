// The ladder "1 m = 10 dm = 100 cm = 1 000 mm" is longer than the line of a phone held sideways,
// and "mm." stood alone on the line below. A sum that has to break does so at one of its signs.
import { describe, expect, it } from 'vitest';
import { setExpressionText } from './expression-spans';

interface Piece {
  className: string;
  textContent: string;
  inside: (Piece | string)[];
}
const newPiece = () => {
  const inside: (Piece | string)[] = [];
  return { className: '', textContent: '', inside, append: (p: Piece | string) => inside.push(p) };
};
/** The first piece of a sentence as nested lists of texts. */
const shape = (text: string) => {
  const line = newPiece();
  setExpressionText(line as never, text, { createElement: newPiece } as never);
  const read = (p: Piece | string): unknown =>
    typeof p === 'string' ? p : p.inside.length > 0 ? p.inside.map(read) : [p.textContent];
  return line.inside.filter((p) => typeof p !== 'string').map(read)[0];
};

describe('a sum that is longer than its line', () => {
  it('holds each number and its unit together', () => {
    expect(shape('Thang đo là 1 m = 10 dm = 100 cm = 1\u202F000 mm, bạn đếm lại nhé.')).toEqual([
      ['1 m'],
      ' = ',
      ['10 dm'],
      ' = ',
      ['100 cm'],
      ' = ',
      ['1\u202F000 mm,'],
    ]);
    expect(shape('Tính (300 g + 200 g) × 2 nhé.')).toEqual([['(300 g'], ' + ', ['200 g)'], ' × 2']);
  });

  it('needs no pieces inside when it has no units, and neither does a lone number', () => {
    expect(shape('Tính 3 × 4 = 12 nhé.')).toEqual(['3 × 4 = 12']);
    expect(shape('Đoạn thẳng dài 7 cm.')).toEqual(['7 cm.']);
  });
});
