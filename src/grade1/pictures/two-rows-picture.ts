// Two rows to compare, thing under thing in columns, so a child sees which row reaches further.
// Each row counts from one, and the last hint joins every pair with a dotted line, leaving the
// things without a partner standing alone.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { thingName } from '../countable-things';
import { countingThings } from './countable-thing';
import { type DrawGrade1Picture, hintClasses, pictureRoot, recountStrip } from './grade1-picture';
import { grade1PictureWords } from './grade1-picture-strings';
import type { TwoRowsScene } from './grade1-scenes';
import { gridSpots } from './thing-layout';

/** The air between the rows, where the dotted lines joining the pairs run. */
const ROW_AIR = 40;
/** Five things across must fit the narrow picture room: the air gives way before the thing. */
const PITCH = 120;

export const drawTwoRows: DrawGrade1Picture<TwoRowsScene> = (scene) => {
  const columns = Math.max(3, scene.top, scene.bottom);
  const width = columns * PITCH;
  const strip = recountStrip(2 * PITCH);
  const height = strip + 2 * PITCH + ROW_AIR;
  const element = pictureRoot(width, height, scene.thing);
  if (scene.bottomThing && scene.bottomThing !== scene.thing)
    element.setAttribute(
      'aria-label',
      grade1PictureWords('pictureOfTwo', {
        thing: thingName(scene.thing),
        other: thingName(scene.bottomThing),
      }),
    );
  const top = countingThings(
    scene.thing,
    gridSpots(scene.top, { perRow: columns, columns, left: true, y: strip, pitch: PITCH }).spots,
  );
  const bottom = countingThings(
    scene.bottomThing ?? scene.thing,
    gridSpots(scene.bottom, {
      perRow: columns,
      columns,
      left: true,
      y: strip + PITCH + ROW_AIR,
      pitch: PITCH,
    }).spots,
  );
  // The lower row recounts with the upper one: one button clears both rows.
  top.counter.linked.push(bottom.counter);
  for (const one of [...top.things, ...bottom.things]) element.append(one.element);
  element.append(top.recountButton(width));

  let joined = false;
  const joinPairs = (): void => {
    if (joined) return;
    joined = true;
    const pairs = Math.min(scene.top, scene.bottom);
    for (let column = 0; column < pairs; column++)
      element.append(
        svgEl('line', {
          x1: column * PITCH + PITCH / 2,
          y1: strip + PITCH - 4,
          x2: column * PITCH + PITCH / 2,
          y2: strip + PITCH + ROW_AIR + 4,
          class: 'g1-pair-line',
        }),
      );
  };
  return {
    element,
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 3) joinPairs();
    },
  };
};
