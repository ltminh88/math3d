import { describe, expect, it } from 'vitest';
import { renderGrade1Prompt } from './grade1-words';
import { signOptions } from './sign-options';

const signs = (left: number, right: number) => signOptions(left, right);

describe('the signs of a comparison', () => {
  it('stand in the same order whatever is compared', () => {
    for (const [left, right] of [
      [7, 5],
      [5, 7],
      [6, 6],
    ] as const)
      expect(signs(left, right).map((o) => renderGrade1Prompt(o.label))).toEqual(['>', '<', '=']);
  });

  it('have one that is true', () => {
    const right = (a: number, b: number) =>
      signs(a, b)
        .filter((o) => o.correct)
        .map((o) => renderGrade1Prompt(o.label));
    expect([right(7, 5), right(5, 7), right(6, 6)]).toEqual([['>'], ['<'], ['=']]);
  });
});
