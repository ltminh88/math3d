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

const childrenOf = (count: number): Made[] => {
  const choices = Array.from({ length: count }, (_, i) => ({ id: `${i}`, label: `${i}` }));
  const set = createChoiceButtons(choices, () => {}, doc).element as unknown as Made;
  return set.children;
};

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
});
