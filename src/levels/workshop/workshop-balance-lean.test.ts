// The game teaches that a level balance weighs the same on both sides. With something on one pan
// and nothing on the other it hung level all the same; "pick two weights so that it balances"
// showed a scale that was balanced already.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
  get names(): string[] {
    return (this.attrs.get('class') ?? '').split(' ');
  }
  num(name: string): number {
    return Number(this.attrs.get(name));
  }
}

const PAN_HEIGHT = 20;
/** Vietnamese letters with two marks reach this far above the middle of a 14 px caption. */
const CAPTION_ABOVE = 8;

function scale(weights: readonly number[], count = 1) {
  const board = createBalanceView(
    { kind: 'balance', item: 'i:egg', count, weights, minUnitPx: 32 } as never,
    'quả trứng',
    ((key: string) => key) as never,
  ) as unknown as FakeSvgElement;
  const svg = board.children[0] as FakeSvgElement;
  const [, , width, height] = (svg.attrs.get('viewBox') ?? '').split(' ').map(Number);
  const by = (name: string) => svg.children.filter((el) => el.names.includes(name));
  const pans = by('ws-pan').map((pan) => {
    const [, x, y, w] = (pan.attrs.get('d') ?? '').match(/^M([\d.]+),([\d.]+)h([\d.]+)/) ?? [];
    return { left: Number(x), top: Number(y), width: Number(w) };
  });
  const strings = [
    ...(by('ws-string')[0]?.attrs.get('d') ?? '').matchAll(/M([\d.]+),([\d.]+)V([\d.]+)/g),
  ].map(([, x, from, to]) => ({ x: Number(x), from: Number(from), to: Number(to) }));
  const beam = svg.children.find((el) => el.tag === 'rect' && el.names.includes('ws-metal'));
  const [, turn, atX, atY] = (beam?.attrs.get('transform') ?? 'rotate(0 160 12)').match(
    /^rotate\((-?[\d.]+) ([\d.]+) ([\d.]+)\)$/,
  ) as unknown as string[];
  const lean = (Number(turn) * Math.PI) / 180;
  /** Height of the beam's lower edge over (or under) a place along the picture. */
  const beamBottomAt = (x: number) => {
    const middle = Number(beam?.num('y')) + Number(beam?.num('height')) / 2;
    expect(Number(atY), 'the beam turns about its own middle').toBe(middle);
    return middle + Math.tan(lean) * (x - Number(atX)) + Number(beam?.num('height')) / 2;
  };
  const ends = [30, 290].map((x) => {
    const far = x - Number(atX);
    const middle = Number(atY) + Math.sin(lean) * far;
    return { top: middle - 4, bottom: middle + 4 };
  });
  return {
    pans,
    strings,
    ends,
    beamBottomAt,
    goods: by('ws-goods'),
    caption: by('ws-balance-caption')[0] as FakeSvgElement,
    frame: { width: Number(width), height: Number(height) },
  };
}

describe('a balance', () => {
  beforeEach(() => {
    vi.stubGlobal('document', {
      createElement: (tag: string) => new FakeSvgElement(tag),
      createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('leans to the loaded side when the other pan is empty', () => {
    const { pans } = scale([]);
    expect((pans[0]?.top ?? 0) - (pans[1]?.top ?? 0)).toBeGreaterThanOrEqual(14);
  });

  it('hangs level once the weights stand on the other pan', () => {
    const { pans, ends } = scale([20, 10]);
    expect(pans[0]?.top).toBe(pans[1]?.top);
    expect(ends[0]).toEqual(ends[1]);
  });

  it('keeps both pans on strings of one length that start at the beam', () => {
    for (const weights of [[], [50]]) {
      const { pans, strings, beamBottomAt } = scale(weights);
      expect(strings).toHaveLength(2);
      strings.forEach((string, i) => {
        const pan = pans[i] as (typeof pans)[number];
        expect(string.x).toBe(pan.left + pan.width / 2);
        expect(string.to).toBe(pan.top);
        expect(Math.abs(string.from - beamBottomAt(string.x))).toBeLessThan(1);
      });
      const [a, b] = strings.map((string) => string.to - string.from);
      expect(a).toBeCloseTo(b as number, 5);
    }
  });

  it('stays inside its frame, the thing on its pan and the name clear below it', () => {
    for (const count of [1, 2]) {
      const { pans, ends, goods, caption, frame } = scale([], count);
      for (const end of ends) expect(end.top).toBeGreaterThanOrEqual(0);
      const pan = pans[0] as (typeof pans)[number];
      for (const thing of goods) {
        const foot = thing.num('cy') + thing.num('r');
        expect(foot).toBeLessThanOrEqual(pan.top);
        expect(pan.top - foot).toBeLessThanOrEqual(3);
      }
      expect(caption.num('y') - CAPTION_ABOVE).toBeGreaterThanOrEqual(pan.top + PAN_HEIGHT);
      expect(caption.num('y') + CAPTION_ABOVE).toBeLessThanOrEqual(frame.height);
    }
  });
});
