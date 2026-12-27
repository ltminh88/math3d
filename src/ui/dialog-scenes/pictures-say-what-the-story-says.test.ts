// A child reads the words and looks at the picture: both must tell the same thing. Red paper was
// drawn green, things "that are circled" had no loop round them, circles "that touch" stood apart,
// two different packets were called "2 × sweets", and an empty pan hung level with a full one.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { mountItemPicture } from '../daily-item-picture';

/** Just enough of a page for the drawings: what each part holds and says about itself. */
class FakeElement {
  children: FakeElement[] = [];
  readonly attrs = new Map<string, string>();
  readonly dataset: Record<string, string> = {};
  readonly style = { setProperty: () => {} };
  readonly classList = { add: (name: string) => void this.classes.push(name) };
  private readonly classes: string[] = [];
  textContent = '';
  constructor(readonly tagName: string) {}
  set className(names: string) {
    this.classes.push(names);
  }
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, String(value));
    if (name === 'class') this.classes.push(value);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  append(...added: FakeElement[]): void {
    this.children.push(...added);
  }
  prepend(...added: FakeElement[]): void {
    this.children.unshift(...added);
  }
  querySelector(tag: string): FakeElement | null {
    return this.all().find((el) => el !== this && el.tagName === tag) ?? null;
  }
  all(): FakeElement[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
  /** Every part that carries the class. */
  parts(name: string): FakeElement[] {
    return this.all().filter((el) => el.classes.join(' ').split(' ').includes(name));
  }
  num(name: string): number {
    return Number(this.attrs.get(name));
  }
}

beforeEach(() => {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
  });
});
afterEach(() => vi.unstubAllGlobals());

const drawn = (item: PracticeItem): FakeElement => {
  const host = new FakeElement('div');
  mountItemPicture(host as unknown as HTMLElement, item);
  return host;
};

/** The dealt questions of a skill that tell the story `key`, tiers 1–3. */
function told(skillId: string, key: string): PracticeItem[] {
  const found: PracticeItem[] = [];
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 1; seed <= 200; seed++) {
      const item = itemForSkill(skillId, mulberry32(seed), tier);
      if (item.story.key === key) found.push(item);
    }
  expect(found.length, key).toBeGreaterThan(5);
  return found;
}

const params = (item: PracticeItem) => item.story.params ?? {};

describe('what the picture shows is what the words say', () => {
  it('draws one loop round exactly the things that are circled', () => {
    for (const item of told('fraction-of-set-circle', 'setCircleStory')) {
      const picture = drawn(item);
      const loops = picture.parts('ds-set-loop');
      expect(loops).toHaveLength(1);
      const corners = [...(loops[0]?.getAttribute('d') ?? '').matchAll(/Q([\d.]+),([\d.]+)/g)].map(
        ([, x, y]) => [Number(x), Number(y)] as const,
      );
      const inside = (x: number, y: number): boolean =>
        corners.reduce((is, [x1, y1], i) => {
          const [x2, y2] = corners[(i + 1) % corners.length] as readonly [number, number];
          return y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) ? !is : is;
        }, false);
      for (const thing of picture.parts('ds-set-marked'))
        expect(inside(thing.num('cx'), thing.num('cy')), 'a circled thing').toBe(true);
      for (const thing of picture.parts('ds-set-item'))
        expect(inside(thing.num('cx'), thing.num('cy')), 'a thing left out').toBe(false);
    }
  });

  it('lets the circles of a row touch', () => {
    for (const item of told('geo-radius-diameter', 'circleRow')) {
      const circles = drawn(item).parts('ds-circle');
      circles.slice(1).forEach((circle, i) => {
        const before = circles[i] as FakeElement;
        expect(circle.num('cx') - before.num('cx')).toBe(circle.num('r') + before.num('r'));
      });
    }
  });

  it('leaves the whole outline of a circle, a note and a die inside the picture', () => {
    for (const [skill, key, part, outline] of [
      ['geo-radius-diameter', 'circleRow', 'ds-circle', 3],
      ['money-pick-notes', 'pickStory', 'ds-note', 2],
      ['chance-dice', 'diceStory', 'ds-die', 2.5],
    ] as const)
      for (const item of told(skill, key)) {
        const [picture] = drawn(item).children;
        const [, , width, height] = (picture?.getAttribute('viewBox') ?? '').split(' ').map(Number);
        const shapes = picture?.parts(part) ?? [];
        expect(shapes.length, key).toBeGreaterThan(0);
        for (const shape of shapes) {
          const r = shape.attrs.has('r') ? shape.num('r') : 0;
          const [left, top] = r
            ? [shape.num('cx') - r, shape.num('cy') - r]
            : [shape.num('x'), shape.num('y')];
          const [wide, high] = r ? [2 * r, 2 * r] : [shape.num('width'), shape.num('height')];
          expect(Math.min(left, top), key).toBeGreaterThanOrEqual(outline / 2);
          expect(left + wide + outline / 2, key).toBeLessThanOrEqual(Number(width));
          expect(top + high + outline / 2, key).toBeLessThanOrEqual(Number(height));
        }
      }
  });

  it('draws the red card and the red paper red, every other rectangle as before', () => {
    for (const key of ['squareFromRect', 'squareFromRectPaper'])
      for (const item of told('meas-area-square', key)) {
        expect(drawn(item).parts('ws-paper-red')).toHaveLength(1);
        expect(drawn(item).parts('ws-garden')).toHaveLength(0);
      }
    for (const item of told('meas-area-square', 'squareFromPerim'))
      expect(drawn(item).parts('ws-paper-red')).toHaveLength(0);
  });

  it('names a path in the edging of a bed, a gate in a garden fence', () => {
    for (const item of told('meas-wp-fence', 'fenceBedGate'))
      expect(
        drawn(item)
          .all()
          .map((el) => el.textContent),
      ).toContain(`Lối đi ${params(item).g} m`);
    for (const item of told('meas-wp-fence', 'fenceGate'))
      expect(
        drawn(item)
          .all()
          .map((el) => el.textContent),
      ).toContain(`Cổng ${params(item).g} m`);
  });

  it('never calls two different packets twice the same thing', () => {
    let different = 0;
    for (const item of told('meas-gram-calc', 'gramTotal')) {
      const [caption] = drawn(item).parts('ws-balance-caption');
      expect(params(item).x).not.toBe(params(item).y);
      expect(caption?.textContent).toBe('cả hai thứ');
      different += 1;
    }
    expect(different).toBeGreaterThan(5);
    for (const item of told('meas-gram-calc', 'gramTotalLeft'))
      expect(drawn(item).parts('ws-balance-caption')[0]?.textContent).toBe('2 × gói kẹo');
  });

  it('puts a bag that only goes with a sum on a flat scale: no beam answers for the child', () => {
    for (const [skill, keys] of [
      ['meas-gram', ['convertKgSplit', 'convertKgToG', 'convertGToKg']],
      ['meas-gram', ['gramCompareMixed', 'gramCompareMixedFlip']],
      ['meas-gram-calc', ['gramUnitExpr']],
    ] as const)
      for (const key of keys)
        for (const item of told(skill, key)) {
          expect(drawn(item).parts('ws-pan'), key).toHaveLength(0);
          expect(drawn(item).parts('ws-goods'), key).toHaveLength(1);
        }
  });

  it('leaves its size off the jug where the child is asked how much something holds', () => {
    for (const skill of ['meas-ml', 'meas-ml-calc'])
      for (const item of told(skill, 'estimateMl'))
        expect(drawn(item).parts('ws-jug-capacity'), skill).toHaveLength(0);
    for (const item of told('meas-ml', 'jugRead'))
      expect(drawn(item).parts('ws-jug-capacity')).toHaveLength(1);
  });

  it('asks the thermometer of an estimate with a "?", not with a reading of 0', () => {
    for (const item of told('meas-temperature', 'estimateTemp')) {
      const picture = drawn(item);
      expect(picture.parts('ws-mercury')).toHaveLength(0);
      expect(picture.parts('ws-asked')[0]?.textContent).toBe('?');
    }
    for (const item of told('meas-temperature', 'tempRead')) {
      expect(drawn(item).parts('ws-mercury')).toHaveLength(1);
      expect(drawn(item).parts('ws-asked')).toHaveLength(0);
    }
  });
});
