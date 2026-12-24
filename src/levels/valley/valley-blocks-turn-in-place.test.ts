// ⟲/⟳ in a round with stone blocks. The whole board used to turn: it shrank to stay in view, its
// letters went round with it, and the length of an edge ended up beside another edge.
import { type Mesh, Scene, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { geoSolidIdentify } from '../../geometry/solid-generators';
import { mulberry32 } from '../../learning/seeded-rng';
import { BlockLengths, type OnScreen } from './valley-block-lengths';
import { ValleyCamera } from './valley-camera';
import type { BlockBox, Point, Point3 } from './valley-edge-chips';
import { turnedAbout } from './valley-edge-chips';
import { layoutFigure } from './valley-figure-layout';
import { BOARD } from './valley-layout-constants';
import { ValleySolidsView } from './valley-solids-view';

const STEP = Math.PI / 4;

function solidsRound(tier: 1 | 2, reducedMotion = false) {
  const item: GeoItem = geoSolidIdentify(mulberry32(3), tier);
  const scene = new Scene();
  const view = new ValleySolidsView(scene, reducedMotion);
  view.show(layoutFigure(item));
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) view.frame(1 / 60);
  };
  return { view, run, blocks: scene.children as Mesh[] };
}

describe('turning the stone blocks', () => {
  it('turns every block where it stands', () => {
    const { view, run, blocks } = solidsRound(2);
    const before = blocks.map((b) => b.position.clone());
    view.turn(1);
    expect(view.settled).toBe(false);
    run(3);
    expect(view.settled).toBe(true);
    expect(view.steps).toBe(1);
    expect(blocks).toHaveLength(4);
    for (const [i, block] of blocks.entries()) {
      expect(block.rotation.y).toBeCloseTo(-STEP, 6);
      expect(block.position.distanceTo(before[i] as Vector3)).toBeCloseTo(0, 6);
    }
    view.turn(-1);
    run(3);
    for (const block of blocks) expect(block.rotation.y).toBeCloseTo(0, 6);
  });

  it('is there at once with reduced motion', () => {
    const { view, blocks } = solidsRound(2, true);
    view.turn(1);
    view.frame(1 / 60);
    expect(view.settled).toBe(true);
    for (const block of blocks) expect(block.rotation.y).toBeCloseTo(-STEP, 6);
  });

  it('sets a block that spun in the air down the way it stood before', () => {
    const { view, run, blocks } = solidsRound(1);
    const block = blocks[0] as Mesh;
    const look = (lifted: number | null) =>
      view.update({ lifted, aid: false, selected: new Set<string>() });
    look(0);
    run(2);
    expect(block.position.y).toBeGreaterThan(BOARD.top + 1);
    expect(Math.abs(block.rotation.y)).toBeGreaterThan(0.5);
    look(null);
    run(4);
    expect(block.rotation.y).toBeCloseTo(0, 6);
  });

  it('starts a new round untouched', () => {
    const { view, run, blocks } = solidsRound(2);
    view.turn(1);
    run(3);
    view.show(layoutFigure(geoSolidIdentify(mulberry32(4), 2)));
    view.frame(1 / 60);
    expect(view.steps).toBe(0);
    for (const block of blocks) expect(block.rotation.y).toBeCloseTo(0, 6);
  });
});

describe('the board seen from the side', () => {
  /** How far a view is turned from the front, either way (radians). */
  const angleOf = ({ camera }: ValleyCamera) => {
    const { elements } = camera.matrixWorld;
    return Math.abs(Math.atan2(elements[2] as number, elements[0] as number));
  };

  it('goes straight back when the next round starts in the middle of a long turn', () => {
    const view = new ValleyCamera(false);
    for (let i = 0; i < 5; i++) view.rotate(1);
    for (let i = 0; i < 6; i++) view.update(1 / 60);
    const reached = angleOf(view);
    expect(reached).toBeGreaterThan(1);
    view.straighten();
    let farthest = 0;
    for (let i = 0; i < 240; i++) {
      view.update(1 / 60);
      farthest = Math.max(farthest, angleOf(view));
    }
    expect(view.settled).toBe(true);
    expect(farthest).toBeLessThanOrEqual(reached);
  });

  it('is seen from the front again in the next round', () => {
    const view = new ValleyCamera(false);
    for (let i = 0; i < 5; i++) view.rotate(1);
    for (let i = 0; i < 240; i++) view.update(1 / 60);
    view.straighten();
    // Five steps round is three steps short of a full turn: on that way it never passes the back.
    let farthest = 0;
    for (let i = 0; i < 240; i++) {
      view.update(1 / 60);
      farthest = Math.max(farthest, angleOf(view));
    }
    expect(view.steps).toBe(0);
    expect(view.settled).toBe(true);
    expect(farthest).toBeLessThanOrEqual(3 * STEP + 1e-6);
  });
});

/** The twelve edges of a block, each with the length it has: 0 width, 1 height, 2 depth. */
function edgesOf({ c, size }: BlockBox): { axis: number; from: Point3; to: Point3 }[] {
  const at = (x: number, y: number, z: number): Point3 => [
    c[0] + (x - 0.5) * size[0],
    y * size[1],
    c[1] + (z - 0.5) * size[2],
  ];
  return [0, 1].flatMap((p) =>
    [0, 1].flatMap((q) => [
      { axis: 0, from: at(0, p, q), to: at(1, p, q) },
      { axis: 1, from: at(p, 0, q), to: at(p, 1, q) },
      { axis: 2, from: at(p, q, 0), to: at(p, q, 1) },
    ]),
  );
}

/** How far a point is from a line between two points on the screen (px). */
function farFrom(p: Point, a: Point, b: Point): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const along = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
}

describe('a length belongs to the edge it stands beside', () => {
  const area = { width: 1194, height: 834, coverTop: 124, coverRight: 384, coverBottom: 0 };
  it.each([0, 1, 2, 3, 4, 5, 6, 7])('after %i steps', (step) => {
    const view = new ValleyCamera(true);
    view.setArea(area);
    view.setFlat(false);
    view.frame(4.8, 3.6);
    const onScreen: OnScreen = (x, y, z) => {
      const p = new Vector3(x, BOARD.top + y, z).project(view.camera);
      return { x: ((p.x + 1) / 2) * area.width, y: ((1 - p.y) / 2) * area.height };
    };
    const turn = step * STEP;
    // Tall and thin ones too: there the side beside the front one is out of sight.
    const shapes = [
      [1.5, 1.2, 0.9],
      [1.55, 1.55, 0.17],
      [0.17, 1.55, 1.55],
      [0.6, 1.55, 0.3],
    ] as const;
    const places = [
      [-2.5, -1.7],
      [2.5, 1.7],
      [2.5, -1.7],
      [0, 0],
    ] as const;
    for (const [c, size] of places.flatMap((at) => shapes.map((shape) => [at, shape] as const))) {
      const block: BlockBox = { c, size };
      const lengths = new BlockLengths();
      const chips = ([0, 1, 2] as const).map((axis) => {
        const el = { offsetWidth: 38, offsetHeight: 19, style: { transform: '' } };
        lengths.add(el as unknown as HTMLElement, { of: block, axis });
        return { axis, el };
      });
      lengths.measure();
      lengths.place(turn, onScreen);
      const put = (point: Point3) => onScreen(...turnedAbout(c, turn, point));
      for (const { axis, el } of chips) {
        const [, x, y] = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)$/.exec(el.style.transform) ?? [];
        const at = { x: Number(x), y: Number(y) };
        const near = (own: boolean) =>
          Math.min(
            ...edgesOf(block)
              .filter((edge) => (edge.axis === axis) === own)
              .map((edge) => farFrom(at, put(edge.from), put(edge.to))),
          );
        // Three edges meet in a corner, and a side seen at a slant leans out over its edge: a few
        // pixels farther than another edge is still beside its own.
        expect(near(true), `length ${axis} of ${size} at ${c}`).toBeLessThan(
          near(false) + (axis === 1 ? 9 : 4),
        );
      }
    }
  });
});
