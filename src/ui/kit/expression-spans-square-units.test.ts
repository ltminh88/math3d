// "12 xăng-ti-mét" over "vuông" reads as a length, so a square unit is one piece as well.
import { describe, expect, it } from 'vitest';
import { splitExpressions } from './expression-spans';

const whole = (text: string) =>
  splitExpressions(text)
    .filter((part) => part.expr)
    .map((part) => part.text);

describe('a square unit written with hyphens', () => {
  it('is one piece with its "vuông"', () => {
    expect(whole('Diện tích là bao nhiêu xăng-ti-mét vuông?')).toEqual(['xăng-ti-mét vuông?']);
    expect(whole('Hình A rộng 12 xăng-ti-mét vuông.')).toEqual(['12 xăng-ti-mét vuông.']);
  });

  it('is not made of a word that only begins that way', () => {
    expect(whole('Đo bằng xăng-ti-mét vuôngx')).toEqual(['xăng-ti-mét']);
  });
});
