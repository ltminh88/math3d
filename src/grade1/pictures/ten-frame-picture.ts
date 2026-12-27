// A ten-frame: two rows of five cells, filled from the left, the top row first. The empty cells
// stand dashed, so a child sees both how many there are and how many more would make ten. The
// things in the frame count by touch like any others.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { countingThings } from './countable-thing';
import {
  type DrawGrade1Picture,
  hintClasses,
  pictureRoot,
  recountStrip,
} from './grade1-picture';
import type { TenFrameScene } from './grade1-scenes';
import { CELL, gridSpots, PER_ROW } from './thing-layout';

export const drawTenFrame: DrawGrade1Picture<TenFrameScene> = (scene) => {
  const width = PER_ROW * CELL;
  const height = 2 * CELL;
  const strip = recountStrip(height);
  const element = pictureRoot(width, height + strip, scene.thing);
  element.append(
    svgEl('rect', {
      x: 5,
      y: strip + 5,
      width: width - 10,
      height: height - 10,
      rx: 20,
      class: 'g1-frame',
    }),
  );
  for (let column = 1; column < PER_ROW; column++)
    element.append(
      svgEl('line', {
        x1: column * CELL,
        y1: strip + 8,
        x2: column * CELL,
        y2: strip + height - 8,
        class: 'g1-frame__line',
      }),
    );
  element.append(
    svgEl('line', {
      x1: 8,
      y1: strip + CELL,
      x2: width - 8,
      y2: strip + CELL,
      class: 'g1-frame__line',
    }),
  );
  const cells = gridSpots(10, { columns: PER_ROW, left: true, y: strip }).spots;
  for (const cell of cells.slice(scene.count))
    element.append(
      svgEl('circle', { cx: cell.x, cy: cell.y, r: 36, class: 'g1-frame-cell--empty' }),
    );
  const counting = countingThings(scene.thing, cells.slice(0, scene.count));
  for (const one of counting.things) element.append(one.element);
  element.append(counting.recountButton(width));
  return { element, hint: (rung) => hintClasses(element, rung) };
};
