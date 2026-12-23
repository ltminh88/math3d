// The scale a child reads kilograms from: one tick for every kilogram, the needle exactly on the
// tick of the weight, the printed numbers beside their own ticks and out of the needle's way, and
// the thing weighed standing on the pan with its name.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { renderScene } from '../../ui/dialog-scenes/dialog-scene-registry';
import { createBalanceView } from './workshop-instruments-view';

class FakeElement {
  readonly children: FakeElement[] = [];
  readonly attrs = new Map<string, string>();
  readonly classList = {
    add: (name: string) => void this.attrs.set('class', `${this.attrs.get('class') ?? ''} ${name}`),
  };
  textContent = '';
  className = '';

  constructor(readonly tag: string) {}

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, String(value));
  }

  append(...nodes: FakeElement[]): void {
    this.children.push(...nodes);
  }

  querySelector(tag: string): FakeElement | null {
    return this.children.find((child) => child.tag === tag) ?? null;
  }
}

const inside = (el: FakeElement): FakeElement[] => [el, ...el.children.flatMap(inside)];
const has = (el: FakeElement, name: string): boolean =>
  (el.attrs.get('class') ?? '').split(' ').includes(name);
const num = (el: FakeElement, name: string): number => Number(el.attrs.get(name));

type Pt = readonly [x: number, y: number];

const describeDrawing = (thing: FakeElement): string =>
  JSON.stringify(inside(thing).map((el) => [el.tag, ...el.attrs.entries()]));

function drawDial(kg: number, max: number, item = 'i:kgCat') {
  const board = createBalanceView(
    {
      kind: 'balance',
      item,
      count: 1,
      weights: [],
      platform: true,
      dial: { kg, max },
      minUnitPx: 32,
    },
    'con mèo',
    ((key: string) => key) as never,
  ) as unknown as FakeElement;
  const parts = inside(board);
  const face = parts.find((el) => has(el, 'ws-dial-face')) as FakeElement;
  const centre: Pt = [num(face, 'cx'), num(face, 'cy')];
  /** Clockwise from the top, in degrees, -180 to 180. */
  const angle = ([x, y]: Pt): number => (Math.atan2(x - centre[0], centre[1] - y) * 180) / Math.PI;
  const reach = ([x, y]: Pt): number => Math.hypot(x - centre[0], y - centre[1]);
  const ticks = parts
    .filter((el) => has(el, 'ws-dial-tick'))
    .map((el) => {
      const ends: readonly [Pt, Pt] = [
        [num(el, 'x1'), num(el, 'y1')],
        [num(el, 'x2'), num(el, 'y2')],
      ];
      return { ends, angles: ends.map(angle), reach: ends.map(reach).sort((a, b) => a - b) };
    });
  const needle = parts.find((el) => has(el, 'ws-dial-needle')) as FakeElement;
  const corners = (needle.attrs.get('points') ?? '')
    .split(' ')
    .map((p) => p.split(',').map(Number) as unknown as Pt);
  const tip = corners.reduce((far, p) => (reach(p) > reach(far) ? p : far));
  const numbers = parts
    .filter((el) => has(el, 'ws-dial-number'))
    .map((el) => {
      const at: Pt = [num(el, 'x'), num(el, 'y')];
      return { text: el.textContent, at, angle: angle(at), reach: reach(at) };
    });
  return {
    parts,
    face: num(face, 'r'),
    ticks,
    tip: { angle: angle(tip), reach: reach(tip) },
    numbers,
    reach,
  };
}

/** What a browser measures round a text at the 17 px of .ws-dial-number: taller than its digits. */
const boxOf = (text: string, [x, y]: Pt) => ({
  left: x - text.length * 5.1,
  right: x + text.length * 5.1,
  top: y - 12.8,
  bottom: y + 10.3,
});
type Box = ReturnType<typeof boxOf>;
const holds = (box: Box, [x, y]: Pt): boolean =>
  x > box.left && x < box.right && y > box.top && y < box.bottom;
const apart = (a: Box, b: Box): boolean =>
  a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top;
/** Points along a tick, both ends included. */
const along = ([[x1, y1], [x2, y2]]: readonly [Pt, Pt]): Pt[] =>
  Array.from({ length: 21 }, (_, i) => [x1 + ((x2 - x1) * i) / 20, y1 + ((y2 - y1) * i) / 20]);

beforeEach(() => {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
});

describe('the dial scale', () => {
  it('has one tick for every kilogram, zero included, evenly spaced clockwise', () => {
    for (const max of [10, 20, 40]) {
      const { ticks } = drawDial(1, max);
      expect(ticks.length, `dial to ${max}`).toBe(max + 1);
      const angles = ticks.map(({ angles: [a, b] }) => {
        // A tick points at the centre, so both its ends lie in one direction.
        expect(a).toBeCloseTo(b as number, 5);
        return a as number;
      });
      const step = (angles[1] as number) - (angles[0] as number);
      expect(step).toBeGreaterThan(0);
      for (let kg = 1; kg <= max; kg++)
        expect((angles[kg] as number) - (angles[kg - 1] as number)).toBeCloseTo(step, 5);
      // Zero and the last kilogram stay apart, or a child could not tell a full scale from an empty one.
      expect((angles[max] as number) - (angles[0] as number)).toBeLessThanOrEqual(320);
    }
  });

  it('points the needle exactly at the tick of the weight and lets it touch that tick', () => {
    for (const max of [10, 20, 40])
      for (let kg = 0; kg <= max; kg++) {
        const { ticks, tip } = drawDial(kg, max);
        const tick = ticks[kg];
        expect(tip.angle, `${kg} on a dial to ${max}`).toBeCloseTo(tick?.angles[0] as number, 5);
        expect(tip.reach).toBeGreaterThanOrEqual(tick?.reach[0] as number);
        expect(tip.reach).toBeLessThanOrEqual(tick?.reach[1] as number);
      }
  });

  it('prints every kilogram up to ten, and every fifth on a bigger dial, beside its own tick', () => {
    for (const [max, every] of [
      [10, 1],
      [20, 5],
      [40, 5],
    ] as const) {
      const { numbers, ticks } = drawDial(1, max);
      const printed = Array.from({ length: max / every + 1 }, (_, i) => String(i * every));
      expect(numbers.map((n) => n.text)).toEqual(printed);
      for (const n of numbers) {
        const tick = ticks[Number(n.text)];
        // Digits are centred by eye, which may move a number by a pixel or two.
        const aside = Math.abs(n.angle - (tick?.angles[0] as number));
        expect(aside, `${n.text} of ${max}`).toBeLessThan(2);
        expect(n.reach, `${n.text} of ${max}`).toBeGreaterThan(tick?.reach[1] as number);
      }
    }
  });

  it('keeps every number and the unit clear of the ticks, the rim and one another', () => {
    for (const max of [10, 20, 40]) {
      const { parts, numbers, ticks, face, reach } = drawDial(3, max);
      const unit = parts.filter((el) => el.tag === 'text' && el.textContent === 'kg');
      expect(unit).toHaveLength(1);
      const texts = [
        ...numbers,
        ...unit.map((el) => ({ text: 'kg', at: [num(el, 'x'), num(el, 'y')] as Pt })),
      ].map(({ text, at }) => ({ text, box: boxOf(text, at) }));
      for (const { text, box } of texts) {
        const where = `${text} on a dial to ${max}`;
        expect(
          ticks.filter((tick) => along(tick.ends).some((p) => holds(box, p))),
          where,
        ).toEqual([]);
        for (const corner of [
          [box.left, box.top],
          [box.right, box.top],
          [box.left, box.bottom],
          [box.right, box.bottom],
        ] as Pt[])
          expect(reach(corner), where).toBeLessThan(face);
      }
      for (const [i, a] of texts.entries())
        for (const b of texts.slice(i + 1))
          expect(apart(a.box, b.box), `${a.text} and ${b.text} on a dial to ${max}`).toBe(true);
    }
  });

  it('puts a drawing of its own on the pan for everything it weighs, named in both languages', () => {
    const shapes = new Map<string, string>();
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 0; seed < 200; seed++) {
        const { scene } = itemForSkill('meas-kg-read', mulberry32(seed), tier) as GeoItem;
        if (scene.kind !== 'balance') throw new Error('not a scale');
        const names = (['vi', 'en'] as const).map((lang) => {
          setLanguage(lang);
          const picture = inside(renderScene(scene) as unknown as FakeElement);
          const thing = picture.find((el) => has(el, 'ws-weighed')) as FakeElement;
          expect(thing, scene.item).toBeDefined();
          shapes.set(scene.item, describeDrawing(thing));
          const captions = picture.filter((el) => el.tag === 'text' && has(el, 'ws-label--small'));
          expect(captions, scene.item).toHaveLength(1);
          return captions[0]?.textContent;
        });
        expect(names[0], scene.item).toMatch(/^\p{L}[\p{L} ]+$/u);
        expect(names[1], scene.item).toMatch(/^[a-z][a-z ]+$/);
      }
    expect(shapes.size).toBeGreaterThanOrEqual(12);
    expect(new Set(shapes.values()).size).toBe(shapes.size);
    // A thing without a drawing gets a plain ball, and a child should never meet that one.
    const ball = inside(drawDial(1, 10, 'i:kgNothing').parts[0] as FakeElement).find((el) =>
      has(el, 'ws-weighed'),
    ) as FakeElement;
    expect([...shapes.values()]).not.toContain(describeDrawing(ball));
  });

  it('tells the reading nowhere but on the dial', () => {
    let told = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 40; seed++) {
          const { scene } = itemForSkill('meas-kg-read', mulberry32(seed), tier) as GeoItem;
          for (const el of inside(renderScene(scene) as unknown as FakeElement)) {
            const words = [
              ...['aria-label', 'aria-description', 'title'].map((name) => el.attrs.get(name)),
              ...(el.tag === 'title' || el.tag === 'desc' ? [el.textContent] : []),
            ].filter((text) => text !== undefined);
            told += words.length;
            for (const text of words) expect(text, `${lang} tier ${tier}`).not.toMatch(/\d/);
          }
        }
    }
    expect(told).toBeGreaterThan(0);
  });

  it('leaves the plain platform scale of the estimate questions without a dial', () => {
    const board = createBalanceView(
      { kind: 'balance', item: 'i:x', count: 1, weights: [], platform: true, minUnitPx: 32 },
      'cái ghế',
      ((key: string) => key) as never,
    ) as unknown as FakeElement;
    const parts = inside(board);
    expect(parts.some((el) => /ws-dial|ws-weighed/.test(el.attrs.get('class') ?? ''))).toBe(false);
    expect(parts.filter((el) => has(el, 'ws-goods'))).toHaveLength(1);
  });
});
