// The "Đếm lại" button of a counting picture: in a strip of its own above the things, or in a corner
// where no thing stands.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { grade1PictureWords } from './grade1-picture-strings';
import { pressable } from './pressable-in-a-picture';
import type { Spot } from './thing-layout';

const WIDE = 212;
const TALL = 52;

interface Place {
  readonly width: number;
  readonly height: number;
  readonly strip: boolean;
  /** The side of the square a thing stands on. */
  readonly ground: number;
  readonly spots: readonly Spot[];
}

/**
 * Without a strip the button stands in a corner where no thing's ground lies under it, so a tap
 * meant for a thing never clears the count instead.
 */
function freeCorner({ width, height, ground, spots }: Place): { x: number; y: number } {
  const first = { x: width - WIDE - 8, y: height - TALL - 4 };
  const corners = [
    first,
    { x: 8, y: height - TALL - 4 },
    { x: width - WIDE - 8, y: 4 },
    { x: 8, y: 4 },
  ];
  const clear = ({ x, y }: { x: number; y: number }): boolean =>
    spots.every(
      (spot) =>
        spot.x + ground / 2 <= x ||
        spot.x - ground / 2 >= x + WIDE ||
        spot.y + ground / 2 <= y ||
        spot.y - ground / 2 >= y + TALL,
    );
  return corners.find(clear) ?? first;
}

export function drawRecountButton(place: Place, startAgain: () => void): SVGGElement {
  const { width, strip } = place;
  const at = strip ? { x: width - WIDE - 8, y: 22 } : freeCorner(place);
  const button = svgEl('g', { class: 'g1-recount g1-recount--away' });
  button.append(
    // In its strip the touch area is the whole strip, taller than the words it holds; in a corner
    // it is the button itself, so it reaches over no thing.
    svgEl('rect', {
      x: strip ? width - WIDE - 32 : at.x - 8,
      y: strip ? 0 : at.y - 8,
      width: strip ? WIDE + 32 : WIDE + 16,
      height: strip ? 96 : TALL + 16,
      class: 'g1-recount__hit',
    }),
    svgEl('rect', {
      x: at.x,
      y: at.y,
      width: WIDE,
      height: TALL,
      rx: 26,
      class: 'g1-recount__ground',
    }),
    svgEl(
      'text',
      { x: at.x + WIDE / 2, y: at.y + 27, class: 'g1-recount__words' },
      `↺ ${grade1PictureWords('recount')}`,
    ),
  );
  pressable(button, grade1PictureWords('recount'), startAgain);
  return button;
}
