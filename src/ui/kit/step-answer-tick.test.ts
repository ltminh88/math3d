// The tick of a finished step never stands alone at the end of a line. A sum sits in an
// inline-block span, and no space, not even a no-break one, holds such a span to the text
// before it: "✓" stayed behind the question and "(15 + 1) × 6" began the next line.
import { describe, expect, it } from 'vitest';
import { setExpressionText } from './expression-spans';

const doc = { createElement: (tag: string) => ({ tag, className: '', textContent: '' }) };

function parts(answer: string): Array<string | { textContent: string }> {
  const nodes: Array<string | { textContent: string }> = [];
  const host = { append: (node: string | { textContent: string }) => void nodes.push(node) };
  setExpressionText(host as never, answer, doc as never, '✓\u00a0');
  return nodes;
}

describe('the tick before an answer', () => {
  it('shares one piece of text with the sum, the length or the time after it', () => {
    for (const answer of ['(15 + 1) × 6', '12 cm²', '19:00', '86 420', 'Đúng'])
      expect(parts(answer), answer).toEqual([`✓\u00a0${answer}`]);
  });

  it('leaves the later sums of a long answer whole', () => {
    const nodes = parts('685 − 54 = 631, 11 + 134 = 145');
    expect(nodes[0]).toBe('✓\u00a0685 − 54 = 631,');
    expect(nodes.at(-1)).toMatchObject({ className: 'kit-expr', textContent: '11 + 134 = 145' });
  });
});
