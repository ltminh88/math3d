// The column picture while the child works: a borrow is marked "−1" (the next column's
// question takes one away), a carry "1", and a finished sum has no gold band left.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ColumnCalcScene } from '../../../arithmetic/column-calc-scene-types';
import { sceneRenderer } from './column-calc-scene-svg';

interface Drawn {
  tag: string;
  attrs: Record<string, unknown>;
  text: string;
}

/** Every element the renderer draws, in order. */
function draw(scene: Partial<ColumnCalcScene>): Drawn[] {
  const drawn: Drawn[] = [];
  vi.stubGlobal('document', {
    createElementNS: (_ns: string, tag: string) => {
      const el: Drawn = { tag, attrs: {}, text: '' };
      drawn.push(el);
      return {
        setAttribute: (name: string, value: unknown) => {
          el.attrs[name] = value;
        },
        append: () => {},
        classList: { add: () => {} },
        set textContent(value: string) {
          el.text = value;
        },
      };
    },
  });
  sceneRenderer.render({
    kind: 'column-calc',
    op: '+',
    top: 385,
    bottom: 247,
    filled: [],
    carries: [],
    focusCol: 0,
    ...scene,
  } as never);
  return drawn;
}

const texts = (drawn: Drawn[]): string[] =>
  drawn.filter((d) => d.tag === 'text').map((d) => d.text);
const bands = (drawn: Drawn[]): number => drawn.filter((d) => d.tag === 'rect').length;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('column picture while the child works', () => {
  it('marks a carry with 1 and a borrow with −1', () => {
    const carry = draw({ filled: [2], carries: [1], focusCol: 1 });
    expect(texts(carry)).toContain('1');
    expect(texts(carry)).not.toContain('−1');
    const borrow = draw({ op: '−', top: 403, bottom: 258, filled: [5], carries: [1], focusCol: 1 });
    expect(texts(borrow)).toContain('−1');
    expect(texts(borrow)).not.toContain('1');
  });

  it('a finished sum shows its whole result and no gold band', () => {
    const done = draw({ filled: [2, 3, 6], carries: [1, 1], focusCol: null });
    expect(bands(done)).toBe(0);
    expect(texts(done)).not.toContain('?');
    expect(bands(draw({}))).toBe(1);
  });

  it('a finished sum is written as on paper, without zeros in front', () => {
    const sum = { op: '−' as const, top: 1436, bottom: 1212, carries: [0, 0, 0] };
    // The child answers 0 for the thousands and sees it land there …
    expect(texts(draw({ ...sum, filled: [4, 2, 2, 0], focusCol: 3 }))).toContain('0');
    // … but 1 436 − 1 212 is 224, not 0224.
    expect(texts(draw({ ...sum, filled: [4, 2, 2, 0], focusCol: null }))).not.toContain('0');
    // A difference of nothing keeps its one zero.
    const nothing = draw({ op: '−', top: 5, bottom: 5, filled: [0], focusCol: null });
    expect(texts(nothing)).toContain('0');
  });
});
