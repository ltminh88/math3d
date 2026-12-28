// The clock face and the row of days as they are drawn: where the hands point, where the 12
// stands, the order of the day labels, and which boxes the orange ring touches, and from when.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { drawClockOnTheHour } from './clock-on-the-hour-picture';
import { drawWeekStrip } from './week-strip-picture';

/** A drawn node: its tag, attributes, words and children, nothing of layout. */
class Node {
  textContent = '';
  readonly style: Record<string, string> = {};
  readonly children: Node[] = [];
  private readonly attrs = new Map<string, string>();
  private readonly classes = new Set<string>();

  constructor(readonly tag: string) {}

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
    if (name === 'class') for (const part of value.split(' ')) this.classes.add(part);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  readonly classList = {
    add: (...names: string[]) => {
      for (const name of names) this.classes.add(name);
    },
    contains: (name: string) => this.classes.has(name),
  };
  append(...nodes: Node[]): void {
    this.children.push(...nodes);
  }
  appendChild(node: Node): Node {
    this.children.push(node);
    return node;
  }
  /** Every node below this one, itself first. */
  all(): Node[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
  byClass(name: string): Node[] {
    return this.all().filter((node) => node.classList.contains(name));
  }
}

beforeEach(() => {
  vi.stubGlobal('document', { createElementNS: (_ns: string, tag: string) => new Node(tag) });
});
afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
});

const num = (node: Node, name: string): number => Number(node.getAttribute(name));

describe('the clock face on the full hour', () => {
  it('points the long hand up and the short hand at the hour, below the numbers', () => {
    for (let hour = 1; hour <= 12; hour++) {
      const { element } = drawClockOnTheHour({ kind: 'g1-clock', hour });
      const root = element as unknown as Node;
      const [long] = root.byClass('g1-clock__hand--long');
      const [short] = root.byClass('g1-clock__hand--short');
      if (!long || !short) throw new Error('no hands');
      // The long hand stands at the 12, and ends before the numbers begin.
      expect([num(long, 'x1'), num(long, 'y1')]).toEqual([150, 150]);
      expect(num(long, 'x2')).toBeCloseTo(150, 6);
      expect(num(long, 'y2')).toBeLessThan(150);
      const longReach = 150 - num(long, 'y2');
      // The short hand points at its hour: its angle from straight up, clockwise.
      const dx = num(short, 'x2') - 150;
      const dy = num(short, 'y2') - 150;
      const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
      expect(angle, `hour ${hour}`).toBeCloseTo((hour % 12) * 30, 6);
      const shortReach = Math.hypot(dx, dy);
      expect(shortReach).toBeLessThan(longReach);
      // Neither hand reaches the ring of numbers, so the 12 is never covered.
      const numbers = root.byClass('g1-clock__number');
      const ring = Math.hypot(
        num(numbers[0] as Node, 'x') - 150,
        num(numbers[0] as Node, 'y') - 2 - 150,
      );
      expect(longReach).toBeLessThan(ring - 10);
    }
  });

  it('writes the numbers 1 to 12 in their places, the 12 at the top', () => {
    const { element } = drawClockOnTheHour({ kind: 'g1-clock', hour: 5 });
    const numbers = (element as unknown as Node).byClass('g1-clock__number');
    expect(numbers.map((node) => node.textContent)).toEqual(
      Array.from({ length: 12 }, (_, i) => String(i + 1)),
    );
    const twelve = numbers[11] as Node;
    expect(num(twelve, 'x')).toBeCloseTo(150, 6);
    expect(num(twelve, 'y')).toBeLessThan(60);
    const three = numbers[2] as Node;
    expect(num(three, 'x')).toBeGreaterThan(240);
    expect(Math.abs(num(three, 'y') - 152)).toBeLessThan(3);
    const six = numbers[5] as Node;
    expect(num(six, 'x')).toBeCloseTo(150, 6);
    expect(num(six, 'y')).toBeGreaterThan(240);
  });

  it('makes the short hand stand out only from the second hint', () => {
    const drawn = drawClockOnTheHour({ kind: 'g1-clock', hour: 5 });
    const root = drawn.element as unknown as Node;
    drawn.hint?.(1);
    expect(root.classList.contains('g1-clock--look')).toBe(false);
    drawn.hint?.(2);
    expect(root.classList.contains('g1-clock--look')).toBe(true);
  });
});

describe('the row of seven days', () => {
  it('labels the days Monday first, in both languages', () => {
    const vi = drawWeekStrip({ kind: 'g1-week-strip', named: [0] });
    expect(
      (vi.element as unknown as Node).byClass('g1-day__name').map((n) => n.textContent),
    ).toEqual(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
    setLanguage('en');
    const en = drawWeekStrip({ kind: 'g1-week-strip', named: [0] });
    expect(
      (en.element as unknown as Node).byClass('g1-day__name').map((n) => n.textContent),
    ).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  });

  it('is one strip, not seven buttons: no gaps and no rounded corners between the days', () => {
    const { element } = drawWeekStrip({ kind: 'g1-week-strip', named: [2] });
    const boxes = (element as unknown as Node).byClass('g1-day__box');
    expect(boxes).toHaveLength(7);
    for (const [i, box] of boxes.entries()) {
      expect(num(box, 'rx') || 0).toBe(0);
      expect(num(box, 'y')).toBe(num(boxes[0] as Node, 'y'));
      expect(num(box, 'height')).toBe(num(boxes[0] as Node, 'height'));
      if (i > 0) {
        const before = boxes[i - 1] as Node;
        expect(num(box, 'x')).toBe(num(before, 'x') + num(before, 'width'));
      }
    }
  });

  it('rings only the days the question names, and only from the second hint', () => {
    const drawn = drawWeekStrip({ kind: 'g1-week-strip', named: [1, 5] });
    const days = (drawn.element as unknown as Node).byClass('g1-day');
    const ringed = () =>
      days.flatMap((day, place) => (day.classList.contains('g1-day--named') ? [place] : []));
    expect(ringed()).toEqual([]);
    drawn.hint?.(1);
    expect(ringed()).toEqual([]);
    drawn.hint?.(2);
    expect(ringed()).toEqual([1, 5]);
  });
});
