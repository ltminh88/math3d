// Place-value table picture (phase 16): one column per place, the digit's worth
// of unit blocks stacked in it, the digit itself underneath. Blocks are the digit
// in that place (0–9); a column with more than 9 would show the first 9 plus a
// "×n" badge (the phase-16 risk countermove — no generator makes one today).
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import { PLACE_WORD } from '../../../numbers/numbers-ranges';
import type { NumberScene, PlaceColumn } from '../../../numbers/numbers-scene-types';
import { renderNumbersPrompt } from '../../../numbers/numbers-strings';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { dsLabel, sceneRoot } from '../dialog-scene-svg';

type PlaceValueScene = Extract<NumberScene, { kind: 'place-value' }>;

// Short and wide: on a low phone the picture's height is what shrinks its
// words, so the stacks are kept low and the heads stay readable. The blocks
// lie flat, like bricks: a low stack of squares was a row of dark dots.
const WIDTH = 420;
const HEIGHT = 136;
const BLOCK_WIDTH = 22;
const BLOCK_HEIGHT = 6.5;
const PITCH = 8.5;
const BASELINE = 108;

function renderColumn(col: PlaceColumn, x: number, colWidth: number): SVGElement[] {
  const cx = x + colWidth / 2;
  const parts: SVGElement[] = [
    dsLabel(cx, 20, renderNumbersPrompt({ key: `item_${col.place}` }), 'middle', 'ds-place-head'),
  ];
  // The block area: a faint frame so a zero column still shows its place.
  parts.push(
    svgEl('rect', {
      x: cx - 18,
      y: BASELINE - 9 * PITCH,
      width: 36,
      height: 9 * PITCH,
      class: 'ds-block-frame',
    }),
  );
  const shown = Math.min(col.blocks, 9);
  for (let i = 0; i < shown; i++) {
    parts.push(
      svgEl('rect', {
        x: cx - BLOCK_WIDTH / 2,
        y: BASELINE - (i + 1) * PITCH + (PITCH - BLOCK_HEIGHT) / 2,
        width: BLOCK_WIDTH,
        height: BLOCK_HEIGHT,
        class: 'ds-block',
      }),
    );
  }
  if (col.blocks > 9) parts.push(dsLabel(cx, BASELINE - 9 * PITCH - 12, `×${col.blocks}`));
  parts.push(dsLabel(cx, 126, String(col.blocks), 'middle', 'ds-place-count'));
  return parts;
}

function renderPlaceValue(scene: PlaceValueScene): SVGElement {
  const n = scene.columns.length;
  const colWidth = WIDTH / n;
  const label = scene.columns.map((c) => `${c.blocks} ${PLACE_WORD[c.place]}`).join(', ');
  const svg = sceneRoot(WIDTH, HEIGHT, `Bảng giá trị: ${label}`);
  scene.columns.forEach((col, i) => {
    svg.append(...renderColumn(col, i * colWidth, colWidth));
  });
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['place-value'],
  render(scene) {
    return renderPlaceValue(scene as PlaceValueScene);
  },
};
