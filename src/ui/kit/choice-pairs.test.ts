// Four answers used to stand three to a row with the last one alone under them. The set keeps
// four answers in two pairs, so a stylesheet can put them four or two to a row.
import { describe, expect, it } from 'vitest';
import { createChoiceButtons } from './choice-buttons';

interface Made {
  tag: string;
  className: string;
  children: Made[];
}

const make = (tag: string): Made & Record<string, unknown> => {
  const children: Made[] = [];
  const add = (...more: Made[]) => children.push(...more);
  return {
    tag,
    className: '',
    children,
    dataset: {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    setAttribute: () => {},
    addEventListener: () => {},
    append: add,
    appendChild: add,
    remove: () => {},
  };
};
const doc = {
  createElement: make,
  createTextNode: () => make('#text'),
} as unknown as Document;

const setOf = (...labels: string[]): Made => {
  const choices = labels.map((label, i) => ({ id: `${i}`, label }));
  return createChoiceButtons(choices, () => {}, doc).element as unknown as Made;
};
const childrenOf = (count: number): Made[] =>
  setOf(...Array.from({ length: count }, (_, i) => `${i}`)).children;

describe('answer choices in rows', () => {
  it('keeps four answers in two pairs', () => {
    const pairs = childrenOf(4);
    expect(pairs.map((pair) => pair.className)).toEqual(['kit-choices__pair', 'kit-choices__pair']);
    for (const pair of pairs)
      expect(pair.children.map((child) => child.tag)).toEqual(['button', 'button']);
  });

  it('leaves two or three answers side by side', () => {
    for (const count of [2, 3])
      expect(childrenOf(count).map((child) => child.tag)).toEqual(Array(count).fill('button'));
  });

  it('says when one of four answers is a sentence, too long for half a row on a phone', () => {
    expect(setOf('1/4', '2/4', '3/4', 'chưa tô phần nào').className).not.toContain('sentences');
    expect(setOf('1/4', '2/4', '3/4', 'Các phần không bằng nhau').className).toContain(
      'kit-choices--sentences',
    );
  });
});
