// A solid drawn as svg in a box of 120: its front face, and its top and side faces shaded, so a
// cube's equal edges and a cuboid's longer way are plain. The same drawing stands in an answer
// button and, for a real thing, large in a picture. Round solids are drawn round.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { SHAPE_COLOURS } from '../shapes-and-place/flat-shape-forms';
import type { SolidForm } from '../shapes-and-place/solid-forms';
import './shapes-and-place.css';

export const solidBody = (
  tag: 'circle' | 'rect' | 'polygon' | 'ellipse',
  attrs: Record<string, string | number>,
) => svgEl(tag, { ...attrs, class: 'g1-flat-shape__body' });
const shade = (points: string, fill: string, opacity: number) =>
  svgEl('polygon', { points, fill, opacity, class: 'g1-solid__shade' });
export const solidDetail = (d: string) => svgEl('path', { d, class: 'g1-shape-object__detail' });

export function solidGroup(...children: SVGElement[]): SVGGElement {
  const element = svgEl('g', {});
  element.append(...children);
  return element;
}

/** A cube or a cuboid: front face `w` by `h`, back face shifted `depth` sideways and up. */
export function drawBox(w: number, h: number, depth: number, fill: string): SVGGElement {
  const up = Math.abs(depth) * 0.7;
  const x = 60 - w / 2 - depth / 2;
  const y = 60 - h / 2 + up / 2;
  const back = { x: x + depth, y: y - up };
  const corner = (px: number, py: number): string => `${px},${py}`;
  // The side face stands at the edge the back face is shifted to.
  const edge = depth > 0 ? { front: x + w, back: back.x + w } : { front: x, back: back.x };
  return solidGroup(
    solidBody('polygon', {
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
    solidBody('polygon', {
      points: [
        corner(edge.front, y),
        corner(edge.back, back.y),
        corner(edge.back, back.y + h),
        corner(edge.front, y + h),
      ].join(' '),
      fill,
    }),
    shade(
      [
        corner(edge.front, y),
        corner(edge.back, back.y),
        corner(edge.back, back.y + h),
        corner(edge.front, y + h),
      ].join(' '),
      '#000000',
      0.18,
    ),
    solidBody('rect', { x, y, width: w, height: h, fill }),
  );
}

export function drawBall(w: number, fill: string): SVGGElement {
  const r = w / 2;
  return solidGroup(
    solidBody('circle', { cx: 60, cy: 60, r, fill }),
    solidDetail(
      `M${60 - r} 60 Q60 ${60 - r * 0.55} ${60 + r} 60 Q60 ${60 + r * 0.55} ${60 - r} 60`,
    ),
    solidDetail(
      `M60 ${60 - r} Q${60 - r * 0.55} 60 60 ${60 + r} Q${60 + r * 0.55} 60 60 ${60 - r}`,
    ),
  );
}

export function drawCan(w: number, h: number, fill: string): SVGGElement {
  const x = 60 - w / 2;
  const y = 60 - h / 2;
  // The bottom curves like the mouth: a cylinder seen from a little above.
  return solidGroup(
    svgEl('path', {
      d: `M${x} ${y + 8} L${x} ${y + h - 8} Q60 ${y + h + 10} ${x + w} ${y + h - 8} L${x + w} ${y + 8} Z`,
      fill,
      class: 'g1-flat-shape__body',
    }),
    solidBody('ellipse', { cx: 60, cy: y + 8, rx: w / 2, ry: 9, fill }),
    solidDetail(`M${x} ${60 + h / 4} L${x + w} ${60 + h / 4}`),
  );
}

export function drawHat(w: number, h: number, fill: string): SVGGElement {
  const base = 60 + h / 2 - 10;
  return solidGroup(
    solidBody('polygon', {
      points: `60,${60 - h / 2} ${60 + w / 2},${base} ${60 - w / 2},${base}`,
      fill,
    }),
    solidBody('ellipse', { cx: 60, cy: base + 4, rx: w / 2 + 8, ry: 10, fill }),
    solidDetail(`M${60 - w / 4} ${60 + h / 6} L${60 + w / 4} ${60 + h / 6}`),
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
