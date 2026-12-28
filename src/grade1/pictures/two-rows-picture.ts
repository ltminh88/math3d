// Two rows to compare, thing under thing in columns, so a child sees which row reaches further.
// Each row counts from one, and the last hint joins every pair with a dotted line, leaving the
// things without a partner standing alone. From seven things a row stands in two lines of five,
// or the things would shrink under a finger; then the last hint dims each pair instead of
// joining it, and the things left over stay bright.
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

/**
 * How wide the drawing stands: one line of a row, never the whole row. From seven
 * things a row stands in two lines of five, and counting all of them made the
 * drawing half as wide again, shrinking every ground under a finger.
 */
const pitchOf = (row: 'top' | 'bottom', sparse?: 'top' | 'bottom'): number =>
  sparse === row ? PITCH * 1.25 : PITCH;

/**
 * Where a pair's joining line ends: the middle of the thing above and the middle of its
 * partner below. A sparse row stands wider, so the line slants; a straight line at the
 * column's place would touch the wrong things and leave the sparse row's last thing bare.
 */
export function pairLineEnds(
  column: number,
  sparse?: 'top' | 'bottom',
): { x1: number; x2: number } {
  return {
    x1: column * pitchOf('top', sparse) + pitchOf('top', sparse) / 2,
    x2: column * pitchOf('bottom', sparse) + pitchOf('bottom', sparse) / 2,
  };
}

export function twoRowsWidth(top: number, bottom: number, sparse?: 'top' | 'bottom'): number {
  const columns = Math.max(top, bottom) >= 7 ? 5 : Math.max(3, top, bottom);
  return Math.max(
    columns * PITCH,
    Math.min(top, columns) * pitchOf('top', sparse),
    Math.min(bottom, columns) * pitchOf('bottom', sparse),
  );
}

export const drawTwoRows: DrawGrade1Picture<TwoRowsScene> = (scene) => {
  const twoLines = Math.max(scene.top, scene.bottom) >= 7;
  const columns = twoLines ? 5 : Math.max(3, scene.top, scene.bottom);
  const lines = (count: number): number => (twoLines ? Math.ceil(count / 5) : 1);
  // A sparse row stands wider, thing to thing, so length alone does not answer the question.
  const width = twoRowsWidth(scene.top, scene.bottom, scene.sparse);
  const strip = recountStrip(2 * PITCH);
  const topHeight = lines(scene.top) * PITCH;
  const height = strip + topHeight + ROW_AIR + lines(scene.bottom) * PITCH;
  const element = pictureRoot(width, height, scene.thing);
  if (scene.bottomThing && scene.bottomThing !== scene.thing)
    element.setAttribute(
      'aria-label',
      grade1PictureWords('pictureOfTwo', {
        thing: thingName(scene.thing),
        other: thingName(scene.bottomThing),
      }),
    );
  const row = (count: number, y: number, which: 'top' | 'bottom') =>
    gridSpots(count, {
      perRow: columns,
      columns: Math.max(columns, Math.min(count, columns)),
      left: true,
      y,
      pitch: pitchOf(which, scene.sparse),
    }).spots;
  const top = countingThings(scene.thing, row(scene.top, strip, 'top'));
  const bottom = countingThings(
    scene.bottomThing ?? scene.thing,
    row(scene.bottom, strip + topHeight + ROW_AIR, 'bottom'),
  );
  // The lower row recounts with the upper one: one button clears both rows.
  top.counter.linked.push(bottom.counter);
  for (const one of [...top.things, ...bottom.things]) element.append(one.element);
  element.append(top.numbers, bottom.numbers, top.recountButton(width, strip > 0));

  let joined = false;
  const joinPairs = (): void => {
    if (joined) return;
    joined = true;
    const pairs = Math.min(scene.top, scene.bottom);
    if (twoLines) {
      for (const group of [top, bottom])
        for (const one of group.things.slice(0, pairs))
          one.element.classList.add('g1-thing--paired');
      return;
    }
    for (let column = 0; column < pairs; column++)
      element.append(
        svgEl('line', {
          ...pairLineEnds(column, scene.sparse),
          y1: strip + PITCH - 4,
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
