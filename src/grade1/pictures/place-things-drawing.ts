// The things and marks of a place picture, each drawn in a box of 120 and known at a glance:
// whole animals, a ball, an apple in one of its three colours, a flower pot; the marks with no
// front (a stool, a table, a tree, a crate, a bed with room under it); and a child and a lorry
// in profile, facing right, so in front and behind are plain. A facing mark is mirrored by the
// picture when it faces left.
import { SHAPE_COLOURS } from '../shapes-and-place/flat-shape-forms';
import { body, detail, filled, group, lowered } from './place-drawing-parts';
import { drawSolidThing } from './solid-things-drawing';
import './shapes-and-place.css';

const eyes = (x1: number, x2: number, y: number): SVGElement[] => [
  body('circle', { cx: x1, cy: y, r: 4, fill: '#333333' }),
  body('circle', { cx: x2, cy: y, r: 4, fill: '#333333' }),
];

/** An apple is red, green or yellow, whatever colour its place in the picture gives it. */
const APPLE_COLOURS: readonly string[] = ['#d93a2b', '#58b368', '#f2c230'];

const THINGS: Readonly<Record<string, (colour: string) => SVGGElement>> = {
  // Whole animals: a body, four legs, a head and a tail, standing on the ground of their box.
  cat: () =>
    group(
      detail('M22 74 Q6 62 12 40'),
      body('ellipse', { cx: 58, cy: 78, rx: 34, ry: 20, fill: '#f2a007' }),
      detail('M38 94 L38 112 M52 96 L52 112 M72 96 L72 112 M86 92 L86 112'),
      body('polygon', { points: '76,44 82,20 94,38', fill: '#f2a007' }),
      body('polygon', { points: '104,44 104,20 92,36', fill: '#f2a007' }),
      body('circle', { cx: 90, cy: 56, r: 20, fill: '#f2a007' }),
      ...eyes(83, 97, 53),
      detail('M86 63 Q90 67 94 63 M104 58 L116 55 M104 64 L116 66'),
    ),
  dog: () =>
    group(
      detail('M24 70 Q8 58 14 42'),
      body('ellipse', { cx: 58, cy: 76, rx: 34, ry: 21, fill: '#c98a4b' }),
      detail('M38 93 L38 112 M52 95 L52 112 M72 95 L72 112 M86 91 L86 112'),
      body('ellipse', { cx: 78, cy: 46, rx: 10, ry: 20, fill: '#8a5a33' }),
      body('circle', { cx: 92, cy: 54, r: 20, fill: '#c98a4b' }),
      body('ellipse', { cx: 104, cy: 62, rx: 11, ry: 8, fill: '#f5e3c8' }),
      ...eyes(90, 90, 48),
      body('ellipse', { cx: 110, cy: 58, rx: 5, ry: 4, fill: '#333333' }),
    ),
  rabbit: () =>
    group(
      body('ellipse', { cx: 54, cy: 84, rx: 32, ry: 22, fill: '#ececf2' }),
      detail('M36 100 L30 112 L48 112 M72 102 L72 112 L90 112'),
      body('ellipse', { cx: 84, cy: 28, rx: 8, ry: 24, fill: '#d9d9e3' }),
      body('ellipse', { cx: 100, cy: 30, rx: 8, ry: 22, fill: '#d9d9e3' }),
      body('circle', { cx: 92, cy: 64, r: 19, fill: '#ececf2' }),
      ...eyes(88, 100, 61),
      detail('M91 70 Q94 73 97 70 M94 73 L94 78'),
      body('circle', { cx: 24, cy: 76, r: 9, fill: '#fdfdf8' }),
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
  'flower-pot': (colour) =>
    group(
      ...[0, 72, 144, 216, 288].map((turn) => {
        const rad = ((turn - 90) * Math.PI) / 180;
        return body('circle', {
          cx: 60 + 20 * Math.cos(rad),
          cy: 34 + 20 * Math.sin(rad),
          r: 15,
          fill: colour,
        });
      }),
      body('circle', { cx: 60, cy: 34, r: 12, fill: '#f2a007' }),
      detail('M60 52 L60 74 M60 64 Q46 60 42 50 Q54 50 60 64'),
      body('polygon', { points: '38,74 82,74 76,112 44,112', fill: '#c1553b' }),
      body('rect', { x: 34, y: 68, width: 52, height: 10, fill: '#a9713f' }),
    ),
};

const MARKS: Readonly<Record<string, () => SVGGElement>> = {
  stool: () =>
    group(
      body('rect', { x: 22, y: 42, width: 76, height: 14, fill: '#c98a4b' }),
      detail('M34 56 L27 117.5 M86 56 L93 117.5 M31 86 L89 86'),
    ),
  table: () =>
    group(
      body('rect', { x: 8, y: 34, width: 104, height: 13, fill: '#a9713f' }),
      detail('M22 47 L22 117.5 M98 47 L98 117.5'),
    ),
  tree: () =>
    group(
      body('rect', { x: 52, y: 66, width: 16, height: 51.5, fill: '#8a5a33' }),
      body('circle', { cx: 60, cy: 42, r: 34, fill: '#1faa59' }),
      body('circle', { cx: 34, cy: 58, r: 22, fill: '#1faa59' }),
      body('circle', { cx: 86, cy: 58, r: 22, fill: '#1faa59' }),
    ),
  crate: () => lowered(9, drawSolidThing('crate')),
  // A bed on legs, so the room under it is plain to see.
  bed: () =>
    group(
      body('rect', { x: 6, y: 30, width: 12, height: 66, fill: '#8a5a33' }),
      body('rect', { x: 6, y: 58, width: 108, height: 16, fill: '#2e86de' }),
      body('rect', { x: 14, y: 46, width: 34, height: 14, fill: '#fdfdf8' }),
      detail('M52 58 L52 74 M18 74 L18 117.5 M102 74 L102 117.5'),
    ),
  // In profile, facing right: the nose and the toes point one way.
  person: () =>
    lowered(
      11.5,
      group(
        body('circle', { cx: 66, cy: 26, r: 17, fill: '#f2c79b' }),
        filled('M49 28 Q48 9 66 9 Q84 9 83 26 Q76 15 63 16 Q53 17 49 28 Z', '#6b4226'),
        body('circle', { cx: 74, cy: 27, r: 3, fill: '#333333' }),
        detail('M80 24 Q88 28 80 32'),
        filled('M52 44 L74 44 L78 78 L50 78 Z', '#2e86de'),
        detail('M72 52 L94 66 M58 78 L48 106 L62 106 M70 78 L84 100 L96 96'),
      ),
    ),
  // A lorry facing right: its cab at the front, its load bed behind, so which way it goes is
  // plain at a glance.
  lorry: () =>
    lowered(
      19.5,
      group(
        body('rect', { x: 6, y: 26, width: 58, height: 52, fill: '#8854d0' }),
        filled('M66 78 L66 44 L88 44 L104 60 L112 64 L112 78 Z', '#e4572e'),
        body('rect', { x: 72, y: 48, width: 16, height: 13, fill: '#bfe3f2' }),
        body('circle', { cx: 28, cy: 86, r: 12, fill: '#333333' }),
        body('circle', { cx: 90, cy: 86, r: 12, fill: '#333333' }),
        body('circle', { cx: 28, cy: 86, r: 5, fill: '#d9d9e3' }),
        body('circle', { cx: 90, cy: 86, r: 5, fill: '#d9d9e3' }),
        body('circle', { cx: 108, cy: 68, r: 4, fill: '#f2a007' }),
      ),
    ),
};

/** How far each thing is lowered so its lowest drawn point stands on the ground it stands on:
 * these drawings end above the foot of their box, and a thing must not float. */
const DROP: Readonly<Record<string, number>> = {
  cat: 5.5,
  dog: 5.5,
  rabbit: 5.5,
  bird: 5.5,
  ball: 15.5,
  apple: 15.2,
  'flower-pot': 5.5,
};

/** One thing of a place picture in its box of 120, in the colour its place gives it. */
export function drawPlaceThing(id: string, colour: number): SVGGElement {
  const draw = THINGS[id];
  if (!draw) throw new Error(`grade 1: no place thing "${id}"`);
  const drawn =
    id === 'apple'
      ? draw(APPLE_COLOURS[colour % APPLE_COLOURS.length] as string)
      : draw(SHAPE_COLOURS[colour % SHAPE_COLOURS.length] ?? '#888888');
  const drop = DROP[id] ?? 0;
  return drop ? lowered(drop, drawn) : drawn;
}

/** The mark a place picture is read against, in its box of 120. */
export function drawPlaceMark(id: string): SVGGElement {
  const draw = MARKS[id];
  if (!draw) throw new Error(`grade 1: no place mark "${id}"`);
  return draw();
}
