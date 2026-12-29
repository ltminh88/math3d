// The cures for the shapes-and-place block: a solid's side face stands on the side its depth
// points to, every place scene could be real, the middle question names nothing in its buttons,
// English keeps its capitals at the front, two place buttons stand in the sentence's order, and
// counting answers 3, 4 and 5 come up evenly at the upper tiers.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { drawPlaceThing } from '../pictures/place-things-drawing';
import { drawSolid } from '../pictures/solid-drawing';
import { countShapes } from './count-shapes';
import { pickTheSolid } from './pick-the-solid';
import { SOLID_FORMS, SOLID_OBJECTS } from './solid-forms';
import { whereIsIt } from './where-is-it';

class FakeSvg {
  readonly children: FakeSvg[] = [];
  private readonly attrs = new Map<string, string>();
  constructor(readonly tag: string) {}
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  append(...nodes: FakeSvg[]): void {
    this.children.push(...nodes);
  }
  readonly classList = { add: () => {} };
  all(): FakeSvg[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
}
const stub = () =>
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeSvg(tag),
    createElementNS: (_ns: string, tag: string) => new FakeSvg(tag),
  });
afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
});

const optionsOf = (item: Grade1Item) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error('no choice step');
  return step.options;
};

describe('a solid drawn whole', () => {
  it('stands its side face on the side the depth points to, clear of the front', () => {
    stub();
    for (const form of SOLID_FORMS.filter((one) => one.kind === 'cube' || one.kind === 'box')) {
      const drawn = drawSolid(form, 0) as unknown as FakeSvg;
      const rect = drawn.all().find((one) => one.tag === 'rect');
      const x = Number(rect?.getAttribute('x'));
      const w = Number(rect?.getAttribute('width'));
      const y = Number(rect?.getAttribute('y'));
      const polygons = drawn.all().filter((one) => one.tag === 'polygon');
      const points = polygons.map((one) =>
        (one.getAttribute('points') ?? '')
          .split(' ')
          .map((pair) => pair.split(',').map(Number) as [number, number]),
      );
      // The side face is the polygon that reaches below the front's top edge on one side.
      const side = points.find((pts) => Math.max(...pts.map((p) => p[1])) > y + 1);
      expect(side, form.id).toBeDefined();
      const xs = (side as [number, number][]).map((p) => p[0]);
      if (form.depth > 0) {
        expect(Math.min(...xs), form.id).toBeCloseTo(x + w, 5);
        expect(Math.max(...xs), form.id).toBeGreaterThan(x + w);
      } else {
        expect(Math.max(...xs), form.id).toBeCloseTo(x, 5);
        expect(Math.min(...xs), form.id).toBeLessThan(x);
      }
      // The top face stays above the front, so no two faces cover each other.
      const top = points.find((pts) => Math.max(...pts.map((p) => p[1])) <= y + 1);
      expect(top, form.id).toBeDefined();
    }
  });
});

/** Which marks each thing may stand on, and under: a scene outside this table is not real. */
const ON: Readonly<Record<string, readonly string[]>> = {
  cat: ['table', 'stool', 'bed', 'crate'],
  dog: ['stool', 'bed', 'crate'],
  rabbit: ['stool', 'bed', 'crate'],
  ball: ['table', 'stool', 'bed', 'crate'],
  apple: ['table', 'stool', 'crate'],
  'flower-pot': ['table', 'stool', 'crate'],
  bird: ['table', 'stool', 'crate', 'tree'],
  butterfly: ['table', 'stool', 'crate'],
};
const UNDER: Readonly<Record<string, readonly string[]>> = {
  cat: ['table', 'stool', 'bed'],
  dog: ['table', 'stool', 'bed'],
  rabbit: ['table', 'stool', 'bed'],
  ball: ['table', 'stool', 'bed'],
  apple: ['table', 'stool'],
  'flower-pot': ['table'],
  bird: [],
  butterfly: [],
};
const whereItems = ([1, 2, 3] as const).flatMap((tier) =>
  Array.from({ length: 2000 }, (_, i) => ({
    tier,
    seed: i + 1,
    item: whereIsIt(mulberry32(i + 1), tier),
  })),
);

describe('a place scene that could be real', () => {
  it('keeps every thing where it could stand, over 2000 seeds a tier', () => {
    for (const { item, tier, seed } of whereItems) {
      const scene = item.scene;
      if (scene?.kind !== 'g1-where') throw new Error('no where scene');
      const at = `tier ${tier} seed ${seed} ${scene.layout} ${scene.mark} ${scene.a} ${scene.b} ${scene.c}`;
      const things = [scene.a, scene.b, scene.c].filter(Boolean);
      for (const thing of things) expect(ON[thing], at).toBeDefined();
      if (scene.layout === 'side') {
        expect(['stool', 'table', 'tree', 'crate', 'bed'], at).toContain(scene.mark);
        if (scene.c) expect(ON[scene.c], at).toContain(scene.mark);
      }
      if (scene.layout === 'above') {
        expect(['table', 'stool', 'bed'], at).toContain(scene.mark);
        expect(ON[scene.a], at).toContain(scene.mark);
        expect(UNDER[scene.b], at).toContain(scene.mark);
      }
      if (scene.layout === 'front') {
        expect(['person', 'lorry'], at).toContain(scene.mark);
        expect(scene.c, at).toBe('');
        if (scene.mark === 'lorry')
          for (const thing of things) expect(['ball', 'apple', 'flower-pot'], at).toContain(thing);
      }
      if (scene.layout === 'between') expect(things, at).toHaveLength(3);
    }
  });

  it('colours an apple only red, green or yellow', () => {
    stub();
    for (let colour = 0; colour < 12; colour++) {
      const fills = (drawPlaceThing('apple', colour) as unknown as FakeSvg)
        .all()
        .map((one) => one.getAttribute('fill'))
        .filter(Boolean);
      for (const fill of fills)
        expect(['#d93a2b', '#58b368', '#f2c230', '#1faa59'], `colour ${colour}`).toContain(fill);
    }
  });

  it('asks the middle without naming anything in the buttons', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const { item } of whereItems.filter(
        ({ item }) => item.scene?.kind === 'g1-where' && item.scene.layout === 'between',
      )) {
        const story = renderGrade1Prompt(item.story);
        expect(story).toBe(lang === 'vi' ? 'Ở giữa có gì?' : 'What is in the middle?');
        for (const option of optionsOf(item))
          expect(story.toLowerCase()).not.toContain(renderGrade1Prompt(option.label).toLowerCase());
      }
    }
  });

  it('keeps English capitals at the front of the sentence', () => {
    setLanguage('en');
    for (const { item } of whereItems) {
      const story = renderGrade1Prompt(item.story);
      expect(story, story).not.toMatch(/\s[A-Z]/);
    }
  });

  it('offers two place buttons, in the order the sentence names them', () => {
    const order: Readonly<Record<string, readonly string[]>> = {
      whereSide: ['left', 'right'],
      whereAbove: ['on', 'under'],
      whereFront: ['front', 'behind'],
    };
    let seen = 0;
    for (const { item } of whereItems) {
      const wanted = order[item.story.key];
      if (!wanted) continue;
      seen++;
      expect(optionsOf(item).map((one) => one.id)).toEqual(wanted);
    }
    expect(seen).toBeGreaterThan(1000);
  });
});

describe('the real things of the solids', () => {
  it('has the new things and not the bench or the school bag', () => {
    const ids = SOLID_OBJECTS.map((one) => one.id);
    for (const id of [
      'eraser',
      'pencil-box',
      'milk-carton',
      'dictionary',
      'sugar-lump',
      'marble',
      'orange',
      'paper-roll',
      'candle',
    ])
      expect(ids).toContain(id);
    expect(ids).not.toContain('bench');
    expect(ids).not.toContain('schoolbag');
  });

  it('names a cuboid thing with a cube among the wrong names, never the other way', () => {
    let boxNamed = 0;
    for (const tier of [2, 3] as const)
      for (let seed = 1; seed <= 600; seed++) {
        const item = pickTheSolid(mulberry32(seed), tier);
        if (item.story.key !== 'thingSolidForm') continue;
        const object = SOLID_OBJECTS.find(
          (one) => item.scene?.kind === 'g1-solid-object' && one.id === item.scene.object,
        );
        const ids = optionsOf(item).map((one) => one.id);
        if (object?.solid === 'box') {
          boxNamed++;
          expect(ids, `seed ${seed}`).toContain('cube');
        }
        if (object?.solid === 'cube') expect(ids, `seed ${seed}`).not.toContain('box');
      }
    expect(boxNamed).toBeGreaterThan(50);
  });
});

describe('counting shapes at the upper tiers', () => {
  it('answers 3, 4 and 5 evenly, by choosing among numbers at every tier', () => {
    for (const tier of [2, 3] as const) {
      const counts = new Map<number, number>();
      for (let seed = 1; seed <= 2000; seed++) {
        const item = countShapes(mulberry32(seed), tier);
        const [step] = item.steps;
        expect(step?.kind, `tier ${tier} seed ${seed}`).toBe('choice');
        const right = optionsOf(item).find((one) => one.correct);
        const n = Number(right?.label.params?.n);
        counts.set(n, (counts.get(n) ?? 0) + 1);
        if (tier === 3 && item.scene?.kind === 'g1-shape-picture')
          expect(item.scene.pieces.length, `seed ${seed}`).toBeGreaterThanOrEqual(9);
      }
      for (const n of [3, 4, 5]) {
        expect((counts.get(n) ?? 0) / 2000, `tier ${tier} answer ${n}`).toBeGreaterThanOrEqual(
          0.25,
        );
        expect((counts.get(n) ?? 0) / 2000, `tier ${tier} answer ${n}`).toBeLessThanOrEqual(0.4);
      }
    }
  });
});
