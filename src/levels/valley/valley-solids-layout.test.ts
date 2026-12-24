// "Choose all the cubes": four stone blocks with their edge lengths. Drawn to one scale, a cube of
// 1 cm beside a box of 9 cm was a few pixels wide and lay hidden under its own three lengths.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { geoSolidIdentify } from '../../geometry/solid-generators';
import { mulberry32 } from '../../learning/seeded-rng';
import { BlockLengths, type OnScreen } from './valley-block-lengths';
import { type FreeArea, ValleyCamera } from './valley-camera';
import { blockCorners, type Point, turnedAbout } from './valley-edge-chips';
import { layoutFigure } from './valley-figure-layout';
import { BOARD } from './valley-layout-constants';

const ROUNDS = ([2, 3] as const).flatMap((tier) =>
  Array.from({ length: 40 }, (_, seed): [string, GeoItem] => [
    `tier ${tier}, seed ${seed + 1}`,
    geoSolidIdentify(mulberry32(seed + 1), tier),
  ]),
);

const edgesOf = (item: GeoItem) =>
  item.scene.kind === 'solids' ? item.scene.solids.map((s) => s.dims) : [];

/** Width, height and depth of every block on the board. */
const blocksOf = (item: GeoItem) =>
  layoutFigure(item).draws.flatMap((draw) => (draw.kind === 'block' ? [draw.size] : []));

describe('four stone blocks to choose from', () => {
  it.each(ROUNDS)('%s: the smallest block is still easy to see', (_, item) => {
    const longest = blocksOf(item).map((size) => Math.max(...size));
    expect(Math.min(...longest) / Math.max(...longest)).toBeGreaterThanOrEqual(0.6);
    expect(Math.max(...longest)).toBeLessThanOrEqual(1.6);
  });

  it.each(ROUNDS)('%s: every block keeps its own shape', (_, item) => {
    for (const [i, size] of blocksOf(item).entries()) {
      const dims = edgesOf(item)[i] as number[];
      for (const [axis, edge] of dims.entries())
        expect((size[axis] as number) / size[0]).toBeCloseTo(edge / (dims[0] as number), 6);
    }
  });

  it.each(ROUNDS)('%s: a longer block is never drawn shorter', (_, item) => {
    const drawn = blocksOf(item).map((size) => Math.max(...size));
    const real = edgesOf(item).map((dims) => Math.max(...dims));
    const order = real.map((_edge, i) => i).sort((a, b) => (real[a] ?? 0) - (real[b] ?? 0));
    for (const [n, i] of order.slice(1).entries())
      expect(drawn[i]).toBeGreaterThanOrEqual((drawn[order[n] as number] as number) - 1e-9);
  });
});

/** The free part of the canvas while the question is asked. */
const SCREENS: Record<string, FreeArea> = {
  'iPad sideways': { width: 1194, height: 834, coverTop: 124, coverRight: 384, coverBottom: 0 },
  'iPad sideways with the bars of Safari': {
    width: 1024,
    height: 694,
    coverTop: 104,
    coverRight: 0,
    coverBottom: 220,
  },
  'upright phone': { width: 375, height: 667, coverTop: 148, coverRight: 0, coverBottom: 224 },
};
/** The size of a length and of a letter there (px, a little generous). */
const LENGTH = { width: 38, height: 19 };
const LETTER = { width: 24, height: 21 };

interface Box extends Point {
  readonly width: number;
  readonly height: number;
  readonly what: string;
}

/** The empty rim of a chip (px): only what reaches farther covers something written. */
const RIM = 3;

/** Two chips lie on each other by more than their rim. */
const overlap = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 - RIM &&
  Math.abs(a.y - b.y) < (a.height + b.height) / 2 - RIM;

/** A box covers a part of a block: no line parallel to a side of either passes between them. */
function covers(box: Box, outline: readonly Point[]): boolean {
  const sides = outline.flatMap((p, i) =>
    outline.slice(i + 1).map((q): [number, number] => {
      const long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      return [(q.y - p.y) / long, (p.x - q.x) / long];
    }),
  );
  return [[1, 0] as [number, number], [0, 1] as [number, number], ...sides].every(([wx, wy]) => {
    const across = outline.map((p) => (p.x - box.x) * wx + (p.y - box.y) * wy);
    const own = (Math.abs(wx) * box.width + Math.abs(wy) * box.height) / 2 - 1;
    return Math.min(...across) < own && Math.max(...across) > -own;
  });
}

/** Everything written on the board of `item`, its blocks turned by `turn`, and their outlines. */
function boardOf(item: GeoItem, turn: number, onScreen: OnScreen) {
  const layout = layoutFigure(item);
  const lengths = new BlockLengths();
  const chips = layout.chips.map((chip) => {
    const el = { offsetWidth: LENGTH.width, offsetHeight: LENGTH.height, style: { transform: '' } };
    if (chip.edge) lengths.add(el as unknown as HTMLElement, chip.edge);
    return { chip, el };
  });
  lengths.measure();
  lengths.place(turn, onScreen);
  const boxes = chips.map(({ chip, el }): Box => {
    const what = `${chip.text}${chip.edge ? ` of block ${chip.edge.of.c}` : ''}`;
    if (!chip.edge) return { ...onScreen(chip.at[0], 0.22, chip.at[1]), ...LETTER, what };
    const [, x, y] = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)$/.exec(el.style.transform) ?? [];
    return { x: Number(x), y: Number(y), ...LENGTH, what };
  });
  const outlines = layout.draws.flatMap((block) =>
    block.kind === 'block'
      ? [blockCorners(block).map((corner) => onScreen(...turnedAbout(block.c, turn, corner)))]
      : [],
  );
  return { boxes, outlines };
}

describe('the lengths of the four blocks on the screen', () => {
  for (const [name, area] of Object.entries(SCREENS))
    it(`${name}: they cover no block, no letter and each other neither, at every turn`, () => {
      const view = new ValleyCamera(true);
      view.setArea(area);
      view.setFlat(false);
      view.frame(4.8, 3.6);
      const onScreen: OnScreen = (x, y, z) => {
        const p = new Vector3(x, BOARD.top + y, z).project(view.camera);
        return { x: ((p.x + 1) / 2) * area.width, y: ((1 - p.y) / 2) * area.height };
      };
      const faults: string[] = [];
      for (let step = 0; step < 8; step++)
        for (const [round, item] of ROUNDS) {
          const { boxes, outlines } = boardOf(item, (step * Math.PI) / 4, onScreen);
          for (const [i, a] of boxes.entries()) {
            for (const b of boxes.slice(i + 1))
              if (overlap(a, b)) faults.push(`${round}, step ${step}: ${a.what} on ${b.what}`);
            for (const [n, outline] of outlines.entries())
              if (covers(a, outline))
                faults.push(`${round}, step ${step}: ${a.what} on block ${n}`);
          }
        }
      expect(faults.slice(0, 12), `${faults.length} faults`).toEqual([]);
    });
});
