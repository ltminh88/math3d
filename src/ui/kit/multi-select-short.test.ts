// Letter answers (A, B, C, D, E) used to stand one to a row, so a pick-notes
// question scrolled hundreds of pixels. A set whose labels are all one or two
// characters says so, and the stylesheet stands them on one row.
import { describe, expect, it } from 'vitest';
import { createMultiSelectButtons } from './multi-select-buttons';

const doc = {
  createElement: () => ({
    className: '',
    children: [] as unknown[],
    dataset: {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    setAttribute: () => {},
    addEventListener: () => {},
    append: () => {},
    appendChild: () => {},
    remove: () => {},
  }),
  createTextNode: (text: string) => ({ text }),
} as unknown as Document;

const classesOf = (...labels: string[]): string[] =>
  createMultiSelectButtons(
    labels.map((label, i) => ({ id: String(i), label })),
    () => {},
    doc,
  ).element.className.split(' ');

describe('multi-select answers', () => {
  it('marks a set of one- and two-character labels', () => {
    expect(classesOf('A', 'B', 'C', 'D', 'E')).toContain('kit-multi--short');
    expect(classesOf('14', '3')).toContain('kit-multi--short');
  });

  it('leaves longer labels one to a row', () => {
    expect(classesOf('Hình A', 'Hình B')).toEqual(['kit-multi']);
    expect(classesOf('A', 'Cả hai hình')).toEqual(['kit-multi']);
  });
});
