// One flat shape drawn as svg: filled with its colour and edged in ink, so its sides and corners
// are plain whatever the colour. The same drawing stands in an answer button, alone in a
// picture, and as a piece of a picture built of shapes.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { type FlatShapeForm, outlineOf, SHAPE_COLOURS } from '../shapes-and-place/flat-shape-forms';
import './shapes-and-place.css';

/** The shape in its box of 120, moved to `x, y` and drawn `size` wide. */
export function drawFlatShape(
  form: FlatShapeForm,
  colour: number,
  x = 0,
  y = 0,
  size = 120,
): SVGGElement {
  const group = svgEl('g', {
    class: 'g1-flat-shape',
    transform: `translate(${x} ${y}) scale(${size / 120})`,
  });
  const fill = SHAPE_COLOURS[colour % SHAPE_COLOURS.length] ?? '#888888';
  const { points, radius } = outlineOf(form);
  group.append(
    radius !== undefined
      ? svgEl('circle', { cx: 60, cy: 60, r: radius, fill, class: 'g1-flat-shape__body' })
      : svgEl('polygon', {
          points: (points ?? []).map(([px, py]) => `${px},${py}`).join(' '),
          fill,
          class: 'g1-flat-shape__body',
        }),
  );
  return group;
}

/** A piece of a picture built of shapes: its own box, turned as the picture lays it. */
export function drawShapePiece(
  shape: FlatShapeForm['kind'],
  colour: number,
  w: number,
  h: number,
): SVGGElement {
  const fill = SHAPE_COLOURS[colour % SHAPE_COLOURS.length] ?? '#888888';
  const group = svgEl('g', { class: 'g1-shape-piece__body' });
  if (shape === 'circle') {
    group.append(svgEl('circle', { cx: 0, cy: 0, r: w / 2, fill, class: 'g1-flat-shape__body' }));
  } else if (shape === 'triangle') {
    group.append(
      svgEl('polygon', {
        points: `0,${-h / 2} ${w / 2},${h / 2} ${-w / 2},${h / 2}`,
        fill,
        class: 'g1-flat-shape__body',
      }),
    );
  } else {
    group.append(
      svgEl('rect', {
        x: -w / 2,
        y: -h / 2,
        width: w,
        height: h,
        fill,
        class: 'g1-flat-shape__body',
      }),
    );
  }
  return group;
}
