// An expression of seventeen characters still stands two to a row; a sentence
// answer longer than that takes the whole row. Where a long answer stands beside a short
// one, the set says so: in a narrow column that pair needs two rows.
import { describe, expect, it } from 'vitest';
import { createChoiceButtons } from './choice-buttons';

interface Made {
  className: string;
  children: Made[];
  dataset: Record<string, string>;
  classList: { add(): void; remove(): void; toggle(): void };
  setAttribute(): void;
  addEventListener(): void;
  append(...children: Made[]): void;
  appendChild(child: Made): void;
  remove(): void;
}

const make = (): Made => ({
  className: '',
  children: [],
  dataset: {},
  classList: { add: () => {}, remove: () => {}, toggle: () => {} },
  setAttribute: () => {},
  addEventListener: () => {},
  append(...children: Made[]) {
    this.children.push(...children);
  },
  appendChild(child: Made) {
    this.children.push(child);
  },
  remove: () => {},
});

const doc = { createElement: make, createTextNode: make } as unknown as Document;
const classOf = (labels: string[]) =>
  createChoiceButtons(
    labels.map((label, i) => ({ id: `${i}`, label })),
    () => {},
    doc,
  ).element.className;

describe('sentence answers', () => {
  it('does not call a seventeen-character expression a sentence', () => {
    expect(
      classOf(['(1 + 3) × 3 + 1', '(1 + 3) × 3 − 1', '1 + 3 × 3 − 1', '(1 + 3) × (3 + 1)']),
    ).not.toContain('sentences');
    expect(
      classOf([
        '15 nhóm, còn thừa 5',
        '16 nhóm, còn thừa 5',
        '15 nhóm, còn thừa 1',
        '14 nhóm, còn thừa 11',
      ]),
    ).toContain('sentences');
  });

  it('says when only some of four answers are long', () => {
    const some = (labels: string[]) => classOf(labels).includes('kit-choices--some-long');
    expect(some(['một trăm sáu mươi', 'sáu mươi', 'một trăm', 'một trăm năm mươi'])).toBe(true);
    expect(some(['thứ Ba', 'thứ Năm', 'thứ Tư', 'Chủ nhật'])).toBe(false);
    expect(some(['7 giờ 25 phút', '7 giờ 5 phút', '5 giờ 35 phút', '8 giờ 25 phút'])).toBe(false);
    expect(some(['15 nhóm, còn thừa 5', '16', '14', '13'])).toBe(false);
  });
});
