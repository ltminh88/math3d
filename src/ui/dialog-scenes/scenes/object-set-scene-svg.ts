// Object-set picture (phase 16): the fraction-of-set objects in rows, the marked
// ones filled blue with a loop round them: the story says they are circled. One
// circle per object, `cols` per row; the marked ones come first.

import type { FractionSetScene } from '../../../fractions/fraction-scene-types';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { sceneRoot } from '../dialog-scene-svg';

const WIDTH = 420;
const CELL = 34;
const R = 12;
const TOP = 12;
const LOOP_CORNER = 9;

/** The loop round the first `count` things: whole rows, then a part of the next one. */
function loopRound(count: number, cols: number, left: number): string {
  const rows = Math.floor(count / cols);
  const rest = count % cols;
  const right = left + (rows ? cols : rest) * CELL;
  const low = TOP + Math.max(rows, 1) * CELL;
  const step = left + rest * CELL;
  const corners: (readonly [number, number])[] = [
    [left, TOP],
    [right, TOP],
    [right, low],
    ...(rows && rest
      ? ([
          [step, low],
          [step, low + CELL],
          [left, low + CELL],
        ] as const)
      : ([[left, low]] as const)),
  ];
  // Each corner is cut by a curve, as a pencil would round it.
  const near = (i: number, to: number): string => {
    const [x, y] = corners[i] as readonly [number, number];
    const [u, v] = corners[(to + corners.length) % corners.length] as readonly [number, number];
    return `${x + Math.sign(u - x) * LOOP_CORNER},${y + Math.sign(v - y) * LOOP_CORNER}`;
  };
  const curves = corners.map(([x, y], i) => `L${near(i, i - 1)}Q${x},${y} ${near(i, i + 1)}`);
  return `M${curves.join('').slice(1)}Z`;
}

function renderFractionSet(scene: FractionSetScene): SVGElement {
  const rows = Math.ceil(scene.count / scene.cols);
  const height = 24 + rows * CELL;
  const marked = new Set(scene.marked);
  const svg = sceneRoot(
    WIDTH,
    height,
    `Tập hợp ${scene.count} vật, ${scene.marked.length} vật được khoanh`,
  );
  const left = (WIDTH - scene.cols * CELL) / 2;
  const x0 = left + CELL / 2;
  for (let i = 0; i < scene.count; i++) {
    const col = i % scene.cols;
    const row = Math.floor(i / scene.cols);
    svg.append(
      svgEl('circle', {
        cx: x0 + col * CELL,
        cy: TOP + row * CELL + CELL / 2,
        r: R,
        class: marked.has(i) ? 'ds-set-marked' : 'ds-set-item',
      }),
    );
  }
  const d = loopRound(scene.marked.length, scene.cols, left);
  svg.append(svgEl('path', { d, class: 'ds-set-loop' }));
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['fraction-set'],
  render(scene) {
    return renderFractionSet(scene as FractionSetScene);
  },
};
