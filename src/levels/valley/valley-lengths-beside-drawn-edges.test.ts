// What is written on the board against what is drawn there: the blocks as three.js turned them and
// the lengths as the labels placed them. A length belongs to the drawn edge it stands beside.
import { type BoxGeometry, Color, type Mesh, Scene, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { geoSolidIdentify } from '../../geometry/solid-generators';
import { mulberry32 } from '../../learning/seeded-rng';
import { FakeElement } from '../shared/level-controller-test-harness';
import { ValleyBoardViews } from './valley-board-views';
import { ValleyCamera } from './valley-camera';
import { layoutFigure } from './valley-figure-layout';
import { VALLEY_COLORS } from './valley-layout-constants';
import type { ValleyRound } from './valley-round-flow';

const AREA = { width: 1194, height: 834, coverTop: 124, coverRight: 384, coverBottom: 0 };
/** Blocks of very different shapes, flat, thin and long ones among them: [tier, seed]. */
const DRAWINGS = [
  [2, 1],
  [2, 44],
  [3, 22],
  [3, 23],
] as const;

let drawn: FakeElement[] = [];
beforeEach(() => {
  drawn = [];
  vi.stubGlobal('document', {
    createElement: () => {
      const el = Object.assign(new FakeElement(), { offsetWidth: 38, offsetHeight: 19 });
      drawn.push(el);
      return el;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

function openBoard(item: GeoItem, reducedMotion: boolean) {
  const scene = new Scene();
  const camera = new ValleyCamera(reducedMotion);
  camera.setArea(AREA);
  const ui = { prepend: () => {} } as unknown as HTMLElement;
  const board = new ValleyBoardViews(
    scene,
    ui,
    camera,
    reducedMotion,
    () => '',
    () => {},
  );
  board.labels.setSize(AREA.width, AREA.height);
  board.setRound({ kind: 'solids', item, layout: layoutFigure(item) } as unknown as ValleyRound);
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) board.update(1 / 60);
  };
  run(reducedMotion ? 1 / 60 : 3);
  return { scene, camera, board, run };
}

const blocksIn = (scene: Scene) =>
  scene.children.filter((child): child is Mesh => {
    const { geometry } = child as Mesh;
    return geometry?.type === 'BoxGeometry' && geometry.hasAttribute('color');
  });

/** The edges of all blocks as they are drawn (px), each with the length the question gives it. */
function drawnEdges({ scene, camera }: { scene: Scene; camera: ValleyCamera }, item: GeoItem) {
  const dims = item.scene.kind === 'solids' ? item.scene.solids.map((solid) => solid.dims) : [];
  return blocksIn(scene).flatMap((mesh, i) => {
    mesh.updateMatrixWorld();
    const { width, height, depth } = (mesh.geometry as BoxGeometry).parameters;
    const at = (x: number, y: number, z: number) => {
      const p = new Vector3((x - 0.5) * width, (y - 0.5) * height, (z - 0.5) * depth)
        .applyMatrix4(mesh.matrixWorld)
        .project(camera.camera);
      return { x: ((p.x + 1) / 2) * AREA.width, y: ((1 - p.y) / 2) * AREA.height };
    };
    const ends = [0, 1].flatMap((p) =>
      [0, 1].flatMap((q) => [
        { axis: 0, a: at(0, p, q), b: at(1, p, q) },
        { axis: 1, a: at(p, 0, q), b: at(p, 1, q) },
        { axis: 2, a: at(p, q, 0), b: at(p, q, 1) },
      ]),
    );
    return ends.map((edge) => ({ ...edge, long: dims[i]?.[edge.axis] as number }));
  });
}

type Edge = ReturnType<typeof drawnEdges>[number];

function farFrom({ x, y }: { x: number; y: number }, { a, b }: Edge): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const along = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(x - a.x - dx * t, y - a.y - dy * t);
}

/** Every length written on the board: its number and the middle of its place (px). */
const written = () =>
  drawn
    .filter((el) => el.className.includes('valley-chip--size'))
    .map((el) => {
      const [, x, y] =
        /translate\((-?[\d.]+)px, (-?[\d.]+)px\)$/.exec(el.style.transform ?? '') ?? [];
      return { long: Number.parseInt(el.textContent, 10), x: Number(x), y: Number(y) };
    });

describe('the lengths of the stone blocks', () => {
  it.each(DRAWINGS)('stand beside an edge that long, tier %i, seed %i', (tier, seed) => {
    const item = geoSolidIdentify(mulberry32(seed), tier);
    for (const direction of [1, -1] as const) {
      const view = openBoard(item, true);
      for (let step = 0; step < 8; step++) {
        if (step) view.board.turn(direction);
        view.run(1 / 60);
        const edges = drawnEdges(view, item);
        expect(edges).toHaveLength(4 * 12);
        for (const [i, length] of written().slice(-12).entries()) {
          const nearest = (same: boolean) =>
            Math.min(
              ...edges
                .filter((e) => (e.long === length.long) === same)
                .map((e) => farFrom(length, e)),
            );
          // Three edges meet in a corner, so another one may be a few pixels nearer, to a height
          // (the second length of every block) a few more: it goes straight to the left.
          expect(nearest(true), `${length.long} cm after ${step * direction} steps`).toBeLessThan(
            nearest(false) + (i % 3 === 1 ? 9 : 4),
          );
        }
      }
    }
  });

  it.each([1, -1] as const)('change sides with the tap, not after the turn (%i)', (direction) => {
    const item = geoSolidIdentify(mulberry32(22), 3);
    const view = openBoard(item, false);
    for (let tap = 0; tap < 4; tap++) {
      view.board.turn(direction);
      // The blocks turn on by less than a degree from here.
      view.run(0.9);
      const seen = written().slice(-12);
      view.run(3);
      for (const [i, length] of written().slice(-12).entries()) {
        const { x, y } = seen[i] as { x: number; y: number };
        expect(Math.hypot(length.x - x, length.y - y), `after tap ${tap + 1}`).toBeLessThan(4);
      }
    }
  });
});

describe('the colours of the stone blocks', () => {
  it('a block that is chosen turns gold, the others stay blue stone', () => {
    const view = openBoard(geoSolidIdentify(mulberry32(1), 2), true);
    view.board.selected = new Set(['o1']);
    view.board.refresh(true);
    for (const [i, mesh] of blocksIn(view.scene).entries()) {
      const { r, g, b } = new Color(i === 1 ? VALLEY_COLORS.gold : VALLEY_COLORS.block);
      const colours = mesh.geometry.getAttribute('color');
      expect(colours.count).toBe(24);
      for (let v = 0; v < colours.count; v++) {
        expect(colours.getX(v)).toBeCloseTo(r, 5);
        expect(colours.getY(v)).toBeCloseTo(g, 5);
        expect(colours.getZ(v)).toBeCloseTo(b, 5);
      }
    }
  });
});
