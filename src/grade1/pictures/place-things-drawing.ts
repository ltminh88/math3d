// The things and marks of a place picture, each drawn in a box of 120 and known at a glance:
// animals, a ball, an apple, a flower; the marks with no front (a stool, a table, a tree, a
// crate); and a child and a car in profile, facing right, so in front and behind are plain.
// A facing mark is mirrored by the picture when it faces left.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { SHAPE_COLOURS } from '../shapes-and-place/flat-shape-forms';
import { drawSolidThing } from './solid-drawing';
import './shapes-and-place.css';

const body = (
  tag: 'circle' | 'rect' | 'polygon' | 'ellipse',
  attrs: Record<string, string | number>,
) => svgEl(tag, { ...attrs, class: 'g1-flat-shape__body' });
const detail = (d: string) => svgEl('path', { d, class: 'g1-shape-object__detail' });
const filled = (d: string, fill: string) =>
  svgEl('path', { d, fill, class: 'g1-flat-shape__body' });

function group(...children: SVGElement[]): SVGGElement {
  const element = svgEl('g', {});
  element.append(...children);
  return element;
}

const eyes = (x1: number, x2: number, y: number): SVGElement[] => [
  body('circle', { cx: x1, cy: y, r: 4, fill: '#333333' }),
  body('circle', { cx: x2, cy: y, r: 4, fill: '#333333' }),
];

const THINGS: Readonly<Record<string, (colour: string) => SVGGElement>> = {
  cat: () =>
    group(
      body('polygon', { points: '32,44 40,14 58,34', fill: '#f2a007' }),
      body('polygon', { points: '88,44 80,14 62,34', fill: '#f2a007' }),
      body('circle', { cx: 60, cy: 66, r: 36, fill: '#f2a007' }),
      ...eyes(47, 73, 62),
      detail('M54 76 Q60 82 66 76 M18 70 L40 74 M18 84 L40 80 M102 70 L80 74 M102 84 L80 80'),
    ),
  dog: () =>
    group(
      body('ellipse', { cx: 28, cy: 58, rx: 14, ry: 30, fill: '#8a5a33' }),
      body('ellipse', { cx: 92, cy: 58, rx: 14, ry: 30, fill: '#8a5a33' }),
      body('circle', { cx: 60, cy: 62, r: 34, fill: '#c98a4b' }),
      body('ellipse', { cx: 60, cy: 78, rx: 17, ry: 12, fill: '#f5e3c8' }),
      ...eyes(47, 73, 56),
      body('ellipse', { cx: 60, cy: 72, rx: 7, ry: 5, fill: '#333333' }),
    ),
  rabbit: () =>
    group(
      body('ellipse', { cx: 44, cy: 30, rx: 11, ry: 28, fill: '#d9d9e3' }),
      body('ellipse', { cx: 76, cy: 30, rx: 11, ry: 28, fill: '#d9d9e3' }),
      body('circle', { cx: 60, cy: 76, r: 32, fill: '#ececf2' }),
      ...eyes(48, 72, 72),
      detail('M56 84 Q60 88 64 84 M60 88 L60 94'),
    ),
  bird: (colour) =>
    group(
      body('ellipse', { cx: 56, cy: 72, rx: 36, ry: 27, fill: colour }),
      body('circle', { cx: 88, cy: 44, r: 19, fill: colour }),
      body('polygon', { points: '104,40 122,47 104,54', fill: '#f2a007' }),
      body('polygon', { points: '24,66 4,50 10,82', fill: colour }),
      ...eyes(92, 92, 40),
      detail('M40 62 Q62 52 76 70 Q58 88 38 80 M52 98 L52 112 M68 98 L68 112'),
    ),
  butterfly: (colour) =>
    group(
      body('ellipse', { cx: 34, cy: 44, rx: 26, ry: 20, fill: colour }),
      body('ellipse', { cx: 86, cy: 44, rx: 26, ry: 20, fill: colour }),
      body('ellipse', { cx: 38, cy: 80, rx: 21, ry: 16, fill: colour }),
      body('ellipse', { cx: 82, cy: 80, rx: 21, ry: 16, fill: colour }),
      body('ellipse', { cx: 60, cy: 64, rx: 8, ry: 30, fill: '#333333' }),
      detail('M56 38 Q44 20 34 18 M64 38 Q76 20 86 18'),
    ),
  ball: (colour) =>
    group(
      body('circle', { cx: 60, cy: 60, r: 42, fill: colour }),
      detail('M18 60 Q60 34 102 60 Q60 86 18 60 M60 18 Q34 60 60 102 Q86 60 60 18'),
    ),
  apple: (colour) =>
    group(
      filled(
        'M60 44 Q44 26 28 42 Q12 60 28 88 Q42 108 60 100 Q78 108 92 88 Q108 60 92 42 Q76 26 60 44 Z',
        colour,
      ),
      detail('M60 42 Q62 28 72 20'),
      body('ellipse', { cx: 84, cy: 26, rx: 14, ry: 8, fill: '#1faa59' }),
    ),
  flower: (colour) =>
    group(
      ...[0, 72, 144, 216, 288].map((turn) => {
        const rad = ((turn - 90) * Math.PI) / 180;
        return body('circle', {
          cx: 60 + 24 * Math.cos(rad),
          cy: 44 + 24 * Math.sin(rad),
          r: 17,
          fill: colour,
        });
      }),
      body('circle', { cx: 60, cy: 44, r: 14, fill: '#f2a007' }),
      detail('M60 66 L60 112 M60 90 Q42 84 36 70 Q54 70 60 90'),
    ),
};

const MARKS: Readonly<Record<string, () => SVGGElement>> = {
  stool: () =>
    group(
      body('rect', { x: 22, y: 42, width: 76, height: 14, fill: '#c98a4b' }),
      detail('M34 56 L28 108 M86 56 L92 108 M31 86 L89 86'),
    ),
  table: () =>
    group(
      body('rect', { x: 8, y: 34, width: 104, height: 13, fill: '#a9713f' }),
      detail('M22 47 L22 108 M98 47 L98 108'),
    ),
  tree: () =>
    group(
      body('rect', { x: 52, y: 66, width: 16, height: 44, fill: '#8a5a33' }),
      body('circle', { cx: 60, cy: 42, r: 34, fill: '#1faa59' }),
      body('circle', { cx: 34, cy: 58, r: 22, fill: '#1faa59' }),
      body('circle', { cx: 86, cy: 58, r: 22, fill: '#1faa59' }),
    ),
  crate: () => drawSolidThing('crate'),
  // In profile, facing right: the nose, the toes and the car's front all point one way.
  person: () =>
    group(
      body('circle', { cx: 66, cy: 26, r: 17, fill: '#f2c79b' }),
      detail('M80 24 Q88 28 80 32'),
      filled('M52 44 L74 44 L78 78 L50 78 Z', '#2e86de'),
      detail('M72 52 L94 66 M58 78 L48 106 L62 106 M70 78 L84 100 L96 96'),
    ),
  car: () =>
    group(
      filled(
        'M10 82 L14 58 Q16 50 28 48 L44 30 Q48 24 58 24 L82 24 Q90 24 96 34 L104 48 Q114 52 114 62 L114 82 Z',
        '#e4572e',
      ),
      body('rect', { x: 50, y: 30, width: 20, height: 16, fill: '#bfe3f2' }),
      body('rect', { x: 74, y: 30, width: 18, height: 16, fill: '#bfe3f2' }),
      body('circle', { cx: 34, cy: 84, r: 13, fill: '#333333' }),
      body('circle', { cx: 92, cy: 84, r: 13, fill: '#333333' }),
      body('circle', { cx: 34, cy: 84, r: 5, fill: '#d9d9e3' }),
      body('circle', { cx: 92, cy: 84, r: 5, fill: '#d9d9e3' }),
      body('circle', { cx: 110, cy: 62, r: 5, fill: '#f2a007' }),
    ),
};

/** One thing of a place picture in its box of 120, in the colour its place gives it. */
export function drawPlaceThing(id: string, colour: number): SVGGElement {
  const draw = THINGS[id];
  if (!draw) throw new Error(`grade 1: no place thing "${id}"`);
  return draw(SHAPE_COLOURS[colour % SHAPE_COLOURS.length] ?? '#888888');
}

/** The mark a place picture is read against, in its box of 120. */
export function drawPlaceMark(id: string): SVGGElement {
  const draw = MARKS[id];
  if (!draw) throw new Error(`grade 1: no place mark "${id}"`);
  return draw();
}
