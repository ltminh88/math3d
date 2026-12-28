// A solid drawn as svg in a box of 120: its front face, and its top and side faces shaded, so a
// cube's equal edges and a cuboid's longer way are plain. The same drawing stands in an answer
// button and, for a real thing, large in a picture. Round solids are drawn round.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { SHAPE_COLOURS } from '../shapes-and-place/flat-shape-forms';
import type { SolidForm, SolidKind } from '../shapes-and-place/solid-forms';
import './shapes-and-place.css';

const body = (
  tag: 'circle' | 'rect' | 'polygon' | 'ellipse',
  attrs: Record<string, string | number>,
) => svgEl(tag, { ...attrs, class: 'g1-flat-shape__body' });
const shade = (points: string, fill: string, opacity: number) =>
  svgEl('polygon', { points, fill, opacity, class: 'g1-solid__shade' });
const detail = (d: string) => svgEl('path', { d, class: 'g1-shape-object__detail' });

function group(...children: SVGElement[]): SVGGElement {
  const element = svgEl('g', {});
  element.append(...children);
  return element;
}

/** A cube or a cuboid: front face `w` by `h`, back face shifted `depth` sideways and up. */
function drawBox(w: number, h: number, depth: number, fill: string): SVGGElement {
  const up = Math.abs(depth) * 0.7;
  const x = 60 - w / 2 - depth / 2;
  const y = 60 - h / 2 + up / 2;
  const back = { x: x + depth, y: y - up };
  const corner = (px: number, py: number): string => `${px},${py}`;
  return group(
    body('polygon', {
      points: [
        corner(x, y),
        corner(back.x, back.y),
        corner(back.x + w, back.y),
        corner(x + w, y),
      ].join(' '),
      fill,
    }),
    shade(
      [corner(x, y), corner(back.x, back.y), corner(back.x + w, back.y), corner(x + w, y)].join(
        ' ',
      ),
      '#ffffff',
      0.3,
    ),
    body('polygon', {
      points: [
        corner(x + w, y),
        corner(back.x + w, back.y),
        corner(back.x + w, back.y + h),
        corner(x + w, y + h),
      ].join(' '),
      fill,
    }),
    shade(
      [
        corner(x + w, y),
        corner(back.x + w, back.y),
        corner(back.x + w, back.y + h),
        corner(x + w, y + h),
      ].join(' '),
      '#000000',
      0.18,
    ),
    body('rect', { x, y, width: w, height: h, fill }),
  );
}

function drawBall(w: number, fill: string): SVGGElement {
  const r = w / 2;
  return group(
    body('circle', { cx: 60, cy: 60, r, fill }),
    detail(`M${60 - r} 60 Q60 ${60 - r * 0.55} ${60 + r} 60 Q60 ${60 + r * 0.55} ${60 - r} 60`),
    detail(`M60 ${60 - r} Q${60 - r * 0.55} 60 60 ${60 + r} Q${60 + r * 0.55} 60 60 ${60 - r}`),
  );
}

function drawCan(w: number, h: number, fill: string): SVGGElement {
  const x = 60 - w / 2;
  const y = 60 - h / 2;
  return group(
    body('rect', { x, y: y + 8, width: w, height: h - 16, fill }),
    body('ellipse', { cx: 60, cy: y + 8, rx: w / 2, ry: 9, fill }),
    detail(`M${x} ${60 + h / 4} L${x + w} ${60 + h / 4}`),
  );
}

function drawHat(w: number, h: number, fill: string): SVGGElement {
  const base = 60 + h / 2 - 10;
  return group(
    body('polygon', {
      points: `60,${60 - h / 2} ${60 + w / 2},${base} ${60 - w / 2},${base}`,
      fill,
    }),
    body('ellipse', { cx: 60, cy: base + 4, rx: w / 2 + 8, ry: 10, fill }),
    detail(`M${60 - w / 4} ${60 + h / 6} L${60 + w / 4} ${60 + h / 6}`),
  );
}

/** One solid form in one colour, in its box of 120. */
export function drawSolid(form: SolidForm, colour: number): SVGGElement {
  const fill = SHAPE_COLOURS[colour % SHAPE_COLOURS.length] ?? '#888888';
  if (form.kind === 'ball') return drawBall(form.w, fill);
  if (form.kind === 'can') return drawCan(form.w, form.h, fill);
  if (form.kind === 'hat') return drawHat(form.w, form.h, fill);
  return drawBox(form.w, form.h, form.depth, fill);
}

/** Each real thing in the box of 120, its solid first and its own marks over it. */
const THINGS: Readonly<Record<string, () => SVGGElement>> = {
  dice: () =>
    group(
      drawBox(70, 70, 22, '#f5f0e6'),
      ...[
        [42, 52],
        [66, 52],
        [54, 66],
        [42, 80],
        [66, 80],
      ].map(([cx, cy]) =>
        body('circle', { cx: cx as number, cy: cy as number, r: 6, fill: '#333333' }),
      ),
    ),
  gift: () =>
    group(
      drawBox(68, 68, 22, '#e84393'),
      detail(
        'M49 42 L49 104 M18 73 L80 73 M49 42 Q30 22 40 34 Q48 42 49 42 Q50 42 58 34 Q68 22 49 42',
      ),
    ),
  crate: () =>
    group(
      drawBox(76, 76, 20, '#c98a4b'),
      detail('M14 52 L82 52 M14 74 L82 74 M14 96 L82 96 M48 30 L48 106'),
    ),
  ice: () => group(drawBox(70, 70, 20, '#bfe3f2'), detail('M34 88 L62 52 M48 96 L72 64')),
  'toy-block': () =>
    group(
      drawBox(66, 66, 22, '#f2a007'),
      detail('M49 52 L56 66 L71 66 L59 75 L64 90 L49 81 L34 90 L39 75 L27 66 L42 66 Z'),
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
  schoolbag: () =>
    group(
      drawBox(62, 84, 14, '#1faa59'),
      detail('M28 52 Q60 34 86 52 L86 76 Q60 88 28 76 Z M44 92 L72 92'),
    ),
  wardrobe: () =>
    group(drawBox(74, 96, 14, '#a9713f'), detail('M56 18 L56 110 M48 58 L48 74 M64 58 L64 74')),
  bench: () =>
    group(drawBox(96, 34, 14, '#2e86de'), detail('M24 78 L24 104 M92 78 L92 104 M16 62 L104 62')),
  ball: () => drawBall(80, '#e4572e'),
  can: () => drawCan(54, 86, '#2e86de'),
  'party-hat': () =>
    group(
      drawHat(72, 90, '#f2a007'),
      body('circle', { cx: 60, cy: 14, r: 9, fill: '#e84393' }),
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

export type { SolidKind };
