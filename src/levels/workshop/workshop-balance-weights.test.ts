// The weights on the balance carry the numbers the question asks the child to add, so every
// label must be readable: each weight is wide enough for its own label, no weight covers
// another, and all of them stand on the pan, for every amount up to 100 g.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { weightsFor } from '../../measurement/measurement-distractors';
import { createBalanceView } from './workshop-instruments-view';

class FakeSvgElement {
  readonly children: FakeSvgElement[] = [];
  textContent = '';
  className = '';
  readonly attrs = new Map<string, string>();

  constructor(readonly tag: string) {}

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, String(value));
  }

  append(...nodes: FakeSvgElement[]): void {
    this.children.push(...nodes);
  }
}

interface Block {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface Label {
  readonly text: string;
  readonly x: number;
  readonly y: number;
}

const FONT = 16;
/** "50g" and "5g" in Nunito ExtraBold, in em, measured in the browser. */
const labelWidth = (text: string): number => FONT * (text.length > 2 ? 1.63 : 1.05);

const classOf = (el: FakeSvgElement): string => el.attrs.get('class') ?? '';

function draw(grams: number): {
  blocks: Block[];
  labels: Label[];
  pan: Block;
  beamBottom: number;
} {
  const board = createBalanceView(
    {
      kind: 'balance',
      item: 'nounCandy',
      count: 1,
      weights: weightsFor(grams),
      minUnitPx: 32,
    } as never,
    'gói kẹo',
    ((key: string) => key) as never,
  ) as unknown as FakeSvgElement;
  const svg = board.children[0] as FakeSvgElement;
  const blocks = svg.children
    .filter((el) => classOf(el) === 'ws-weight')
    .map((el) => {
      const [, left, bottom, width, height] = (el.attrs.get('d') ?? '').match(
        /^M([\d.]+),([\d.]+)h([\d.]+)l-[\d.]+,-([\d.]+)h/,
      ) as unknown as string[];
      return {
        left: Number(left),
        right: Number(left) + Number(width),
        top: Number(bottom) - Number(height),
        bottom: Number(bottom),
      };
    });
  const labels = svg.children
    .filter((el) => classOf(el).includes('ws-label--weight'))
    .map((el) => ({
      text: el.textContent,
      x: Number(el.attrs.get('x')),
      y: Number(el.attrs.get('y')),
    }));
  const beam = svg.children.find((el) => el.tag === 'rect' && classOf(el) === 'ws-metal');
  const pans = svg.children.filter((el) => classOf(el) === 'ws-pan');
  const [, left, top, width] = (pans[1]?.attrs.get('d') ?? '').match(
    /^M([\d.]+),([\d.]+)h([\d.]+)/,
  ) as unknown as string[];
  return {
    blocks,
    labels,
    pan: { left: Number(left), right: Number(left) + Number(width), top: Number(top), bottom: 0 },
    beamBottom: Number(beam?.attrs.get('y')) + Number(beam?.attrs.get('height')),
  };
}

const AMOUNTS = Array.from({ length: 91 }, (_, i) => i + 10);

describe('the weights on the balance', () => {
  beforeEach(() => {
    vi.stubGlobal('document', {
      createElement: (tag: string) => new FakeSvgElement(tag),
      createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('gives every weight room for its own label', () => {
    for (const grams of AMOUNTS) {
      const { blocks, labels } = draw(grams);
      expect(blocks.length, `${grams} g`).toBe(weightsFor(grams).length);
      labels.forEach((label, i) => {
        const block = blocks[i] as Block;
        // The sides lean in, so the label sits in a weight a little narrower than its foot.
        const room = block.right - block.left - 6;
        expect(room, `${grams} g: ${label.text}`).toBeGreaterThanOrEqual(labelWidth(label.text));
        expect(label.x, `${grams} g: ${label.text}`).toBeCloseTo((block.left + block.right) / 2, 5);
      });
    }
  });

  it('never lets a weight cover another, and keeps all of them on the pan', () => {
    for (const grams of AMOUNTS) {
      const { blocks, pan, beamBottom } = draw(grams);
      blocks.forEach((a, i) => {
        expect(a.left, `${grams} g`).toBeGreaterThanOrEqual(pan.left);
        expect(a.right, `${grams} g`).toBeLessThanOrEqual(pan.right);
        expect(a.bottom, `${grams} g`).toBeLessThanOrEqual(pan.top);
        expect(a.top, `${grams} g`).toBeGreaterThan(beamBottom);
        for (const b of blocks.slice(i + 1)) {
          const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          expect(across > 0 && down > 0, `${grams} g: two weights overlap`).toBe(false);
        }
      });
    }
  });
});
