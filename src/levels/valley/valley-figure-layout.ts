// A round's board layout from its geometry item (pure): dispatch on the scene, plus the stone
// blocks of B21 (one block to lift and turn, or up to four to choose from).
import type { GeoItem, GeoScene } from '../../geometry/geo-scene-types';
import { CELLS, layoutAngles, layoutFigure2d, layoutShapes } from './valley-layout-angles-shapes';
import { layoutCircle, layoutCircleRow, layoutSegment } from './valley-layout-segment-circle';
import { type FigureLayout, nameRef, toBoard, type ValleyChip } from './valley-layout-types';

type SolidsScene = Extract<GeoScene, { kind: 'solids' }>;

/** The longest edge of the only block on the board, and of the largest of several (board units). */
const ONLY_BLOCK = 2.6;
const LARGEST_BLOCK = 1.55;

/** Each of several blocks has its own scale: to one scale a cube of 1 cm beside a box of 9 cm is
 *  a few pixels wide. A longer block still looks longer, and every block keeps its own shape. */
function scaleOf(dims: readonly number[], largest: number, single: boolean): number {
  const own = Math.max(...dims);
  return single ? ONLY_BLOCK / own : (LARGEST_BLOCK * (0.6 + (0.4 * own) / largest)) / own;
}

export function layoutSolids(scene: SolidsScene): FigureLayout {
  const single = scene.solids.length === 1;
  const largest = Math.max(...scene.solids.flatMap((s) => s.dims));
  const chips: ValleyChip[] = [];
  const draws: FigureLayout['draws'][number][] = [];
  const targets: FigureLayout['targets'][number][] = [];
  scene.solids.forEach((solid, i) => {
    const k = scaleOf(solid.dims, largest, single);
    const [w = k, h = k, d = k] = solid.dims.map((edge) => edge * k);
    const cell = single ? ([0, 0] as const) : (CELLS[i] ?? [0, 0]);
    const at = toBoard(cell[0], cell[1]);
    const block = { c: at, size: [w, h, d] } as const;
    draws.push({ kind: 'block', ...block, group: `block:${i}` });
    for (const axis of [0, 1, 2] as const)
      chips.push({
        at,
        text: `${solid.dims[axis] ?? 1} cm`,
        kind: 'size',
        edge: { of: block, axis },
      });
    if (!single) chips.push({ at: [at[0] - 1.9, at[1] - 1.35], text: solid.label, kind: 'letter' });
    targets.push({
      id: single ? 'block' : `block:${i}`,
      kind: 'block',
      at,
      y: h / 2,
      name: nameRef('tBlock', { l: solid.label }),
      right: true,
      ...(single ? {} : { option: `o${i}` }),
    });
  });
  return { action: single ? 'lift' : null, draws, targets, chips, halfWidth: 4.8, halfDepth: 3.6 };
}

export function layoutFigure(item: GeoItem): FigureLayout {
  const scene = item.scene;
  switch (scene.kind) {
    case 'segment':
      // Only "find the midpoint" (geo-midpoint, tiers 1-2) asks for M. Its tier 3 shows where M was
      // put and asks if it is the midpoint; geo-midpoint-length says where M is, often off-centre.
      return layoutSegment(scene, item.skillId === 'geo-midpoint' && item.tier !== 3);
    case 'circle':
      return layoutCircle(scene);
    case 'circle-row':
      return layoutCircleRow(scene);
    case 'angles':
      return layoutAngles(scene);
    case 'shapes':
      return layoutShapes(scene);
    case 'figure':
      return layoutFigure2d(scene);
    case 'solids':
      return layoutSolids(scene);
    default:
      throw new Error(`valley: no layout for scene "${scene.kind}"`);
  }
}
