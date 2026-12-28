// Each real thing of the solids stage in the box of 120, its solid first and its own marks
// over it: dice and a sugar lump for the cube, a brick and a pencil box for the cuboid, and
// round things to be wrong with. A cube thing's depth goes with its edge, like a cube form's.
import {
  drawBall,
  drawBox,
  drawCan,
  drawHat,
  solidBody,
  solidDetail,
  solidGroup,
} from './solid-drawing';

const detail = solidDetail;
const group = solidGroup;

/** Each real thing in the box of 120, its solid first and its own marks over it. */
const THINGS: Readonly<Record<string, () => SVGGElement>> = {
  dice: () =>
    group(
      drawBox(70, 70, 28, '#f5f0e6'),
      ...[
        [42, 52],
        [66, 52],
        [54, 66],
        [42, 80],
        [66, 80],
      ].map(([cx, cy]) =>
        solidBody('circle', { cx: cx as number, cy: cy as number, r: 6, fill: '#333333' }),
      ),
    ),
  gift: () =>
    group(
      drawBox(68, 68, 27, '#e84393'),
      detail(
        'M46 44 L46 104 M13 74 L81 74 M46 44 Q27 24 37 36 Q45 44 46 44 Q47 44 55 36 Q65 24 46 44',
      ),
    ),
  crate: () =>
    group(
      drawBox(76, 76, 30, '#c98a4b'),
      detail('M9 54 L83 54 M9 76 L83 76 M9 98 L83 98 M45 32 L45 108'),
    ),
  ice: () => group(drawBox(70, 70, 28, '#bfe3f2'), detail('M34 88 L62 52 M48 96 L72 64')),
  'toy-block': () =>
    group(
      drawBox(66, 66, 26, '#f2a007'),
      detail('M47 54 L54 68 L69 68 L57 77 L62 92 L47 83 L32 92 L37 77 L25 68 L40 68 Z'),
    ),
  brick: () =>
    group(
      drawBox(92, 44, 16, '#c1553b'),
      detail('M22 62 L90 62 M22 78 L90 78 M40 46 L40 62 M68 62 L68 78 M40 78 L40 94'),
    ),
  fridge: () =>
    group(drawBox(54, 96, 16, '#9fc7e8'), detail('M30 48 L76 48 M68 56 L68 72 M68 34 L68 42')),
  suitcase: () =>
    group(
      drawBox(88, 56, 14, '#8854d0'),
      detail('M46 34 L46 24 L74 24 L74 34 M30 34 L30 96 M90 34 L90 96'),
    ),
  wardrobe: () =>
    group(drawBox(74, 96, 14, '#a9713f'), detail('M56 18 L56 110 M48 58 L48 74 M64 58 L64 74')),
  'sugar-lump': () =>
    group(drawBox(64, 64, 26, '#fdfdf8'), detail('M34 58 L40 52 M58 84 L66 76 M44 92 L50 86')),
  eraser: () =>
    group(
      drawBox(92, 40, 16, '#f7f3e8'),
      detail('M18 60 L98 60'),
      solidBody('rect', { x: 52, y: 46, width: 34, height: 28, fill: '#e84393' }),
    ),
  'pencil-box': () =>
    group(
      drawBox(88, 44, 16, '#2e86de'),
      detail('M24 58 L88 58 M38 44 L38 58 M58 44 L58 58 M78 44 L78 58'),
    ),
  'milk-carton': () =>
    group(
      drawBox(54, 92, 16, '#fdfdf8'),
      detail('M25 34 L52 18 L79 34 M52 18 L52 34'),
      solidBody('circle', { cx: 52, cy: 66, r: 13, fill: '#2e86de' }),
    ),
  dictionary: () =>
    group(drawBox(72, 92, 18, '#8854d0'), detail('M30 24 L30 104 M42 44 L72 44 M42 58 L72 58')),
  marble: () =>
    group(
      drawBall(64, '#2e86de'),
      detail('M34 44 Q60 30 84 52 Q58 74 38 84'),
      solidBody('circle', { cx: 46, cy: 42, r: 7, fill: '#fdfdf8' }),
    ),
  orange: () =>
    group(
      drawBall(76, '#f28c13'),
      detail('M60 24 Q62 14 70 10'),
      solidBody('ellipse', { cx: 80, cy: 16, rx: 13, ry: 7, fill: '#1faa59' }),
    ),
  'paper-roll': () => group(drawCan(52, 84, '#fdfdf8'), detail('M44 30 Q60 22 76 30 Q60 38 44 30')),
  candle: () =>
    group(
      drawCan(46, 78, '#f7e8c8'),
      detail('M60 22 L60 32'),
      solidBody('ellipse', { cx: 60, cy: 14, rx: 7, ry: 11, fill: '#f2a007' }),
    ),
  ball: () => drawBall(80, '#e4572e'),
  can: () => drawCan(54, 86, '#2e86de'),
  'party-hat': () =>
    group(
      drawHat(72, 90, '#f2a007'),
      solidBody('circle', { cx: 60, cy: 14, r: 9, fill: '#e84393' }),
      detail('M42 78 L78 78 M48 58 L72 58'),
    ),
};

export function drawSolidThing(id: string): SVGGElement {
  const draw = THINGS[id];
  if (!draw) throw new Error(`grade 1: no solid thing "${id}"`);
  return draw();
}

/** The kind of solid a thing drawing shows, for a test that reads the drawing list. */
export const SOLID_THING_IDS: readonly string[] = Object.keys(THINGS);
