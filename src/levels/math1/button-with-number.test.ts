import { describe, expect, it } from 'vitest';
import { buttonWithNumber } from './button-with-number';

const buttons = (...texts: string[]) =>
  texts.map((textContent) => ({ textContent })) as unknown as HTMLButtonElement[];
const pressed = (texts: string[], digit: string): string | null | undefined =>
  buttonWithNumber(buttons(...texts), digit)?.textContent;

describe('a number key on answers that are numbers', () => {
  it('presses the number it says, wherever that one stands', () => {
    expect(pressed(['3', '2', '4'], '3')).toBe('3');
    expect(pressed(['3', '2', '4'], '4')).toBe('4');
    expect(pressed(['7', '8', '6'], '6')).toBe('6');
  });

  it('presses nothing when no answer is that number', () => {
    expect(pressed(['3', '2', '4'], '1')).toBeUndefined();
  });

  it('takes the first digit of a longer number that no other one begins with', () => {
    expect(pressed(['9', '10', '8'], '1')).toBe('10');
    expect(pressed(['1', '10', '2'], '1')).toBe('1');
    expect(pressed(['12', '10', '2'], '1')).toBeUndefined();
  });
});

describe('a number key on answers in words, signs or sums', () => {
  it('goes by their place', () => {
    expect(pressed(['>', '<', '='], '2')).toBe('<');
    expect(pressed(['bên trái', 'bên phải'], '1')).toBe('bên trái');
    expect(pressed(['4 + 3', '4 − 3'], '4')).toBeUndefined();
  });
});
