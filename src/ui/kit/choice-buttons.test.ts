// Four long answers used to stand one to a row on an upright phone, and the picture they
// ask about shrank to make room. The set says when its labels are long, so a stylesheet
// can put them two to a row; short answers keep their own width.
import { describe, expect, it } from 'vitest';
import { createChoiceButtons } from './choice-buttons';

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
  createChoiceButtons(
    labels.map((label, i) => ({ id: String(i), label })),
    () => {},
    doc,
  ).element.className.split(' ');

describe('answer choices', () => {
  it('marks a set whose answers are all long', () => {
    expect(classesOf('1 giờ kém 15 phút', '2 giờ kém 15 phút')).toContain('kit-choices--long');
  });

  it('leaves a set alone when a short answer can share a row with a long one', () => {
    for (const labels of [
      ['14', '13', '40', '20'],
      ['thứ Ba', 'thứ Năm', 'thứ Tư', 'Chủ nhật'],
      ['Diện tích bằng nhau', 'A', 'B'],
    ])
      expect(classesOf(...labels)).toEqual(['kit-choices']);
  });
});
