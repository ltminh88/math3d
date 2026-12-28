// One thing of a length picture, drawn as itself and lying level: a pencil with its point, a key
// with its teeth, a comb, a ribbon. Its left end stands at `left` and its right end exactly
// `length` centimetres past it, whatever the thing is, so lengths can be compared and measured.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import type { LengthObject, LengthThingId } from '../length-and-time/length-things';

export const LENGTH_COLOURS = ['#d1495b', '#457b9d', '#588157', '#e07a2f'] as const;
/** Leaves have colours of their own: no leaf is blue. */
const LEAF_COLOURS = ['#c8553d', '#9aa83a', '#588157', '#e0a030'] as const;

/** How thick each thing is drawn, in picture units, before a thick or thin build changes it. */
const THICKNESS: Readonly<Record<LengthThingId, number>> = {
  pencil: 20,
  crayon: 24,
  eraser: 34,
  leaf: 40,
  key: 38,
  comb: 40,
  toothbrush: 32,
  ribbon: 32,
};

const rect = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  rx = 0,
): SVGElement => svgEl('rect', { x, y, width, height, rx, fill, class: 'g1-length-object__part' });

const shape = (d: string, fill: string): SVGElement =>
  svgEl('path', { d, fill, class: 'g1-length-object__part' });

function parts(object: LengthObject, x: number, y: number, w: number, h: number): SVGElement[] {
  const colour = LENGTH_COLOURS[object.colour % LENGTH_COLOURS.length] as string;
  const mid = y + h / 2;
  switch (object.thing) {
    case 'pencil':
      return [
        rect(x, y, 11, h, '#f2a7bb', 4),
        rect(x + 11, y, 8, h, '#b8c0c8'),
        rect(x + 19, y, w - 45, h, colour),
        shape(`M${x + w - 26},${y} L${x + w},${mid} L${x + w - 26},${y + h} Z`, '#f0d5a8'),
        shape(
          `M${x + w - 9},${mid - h * 0.17} L${x + w},${mid} L${x + w - 9},${mid + h * 0.17} Z`,
          '#3d3d3d',
        ),
      ];
    case 'crayon':
      return [
        rect(x, y, w - 24, h, colour, 5),
        rect(x + 8, y, 7, h, '#fff3d6'),
        rect(x + w - 42, y, 7, h, '#fff3d6'),
        shape(`M${x + w - 24},${y} L${x + w},${mid} L${x + w - 24},${y + h} Z`, colour),
      ];
    case 'eraser':
      return [
        rect(x, y, w, h, '#fdfdf8', 9),
        rect(x + w * 0.34, y, w * 0.32, h, colour),
        rect(x + w * 0.34, y + h * 0.38, w * 0.32, h * 0.24, '#fff3d6'),
      ];
    case 'leaf': {
      // A short stalk, then the blade: its tip is the end that is measured.
      const from = x + 16;
      const blade = w - 16;
      const bulge = h * 0.66;
      const green = LEAF_COLOURS[object.colour % LEAF_COLOURS.length] as string;
      return [
        rect(x, mid - 2.5, 20, 5, '#8a6b45', 2),
        shape(
          `M${from},${mid} C${from + blade * 0.2},${mid - bulge} ${from + blade * 0.7},${mid - bulge} ` +
            `${x + w},${mid} C${from + blade * 0.7},${mid + bulge} ${from + blade * 0.2},${mid + bulge} ` +
            `${from},${mid} Z`,
          green,
        ),
        // Pale and thin, right up to the tip: a dark vein that stops short would look like the end.
        svgEl('path', {
          d: `M${from},${mid} L${x + w - 3},${mid}`,
          stroke: '#fff3d6',
          'stroke-width': 1.5,
          'stroke-opacity': 0.75,
        }),
      ];
    }
    case 'key': {
      const shaft = h * 0.26;
      return [
        svgEl('circle', {
          cx: x + h / 2,
          cy: mid,
          r: h / 2 - 4,
          fill: 'none',
          stroke: colour,
          'stroke-width': 8,
          class: 'g1-length-object__ring',
        }),
        rect(x + h * 0.72, mid - shaft / 2, w - h * 0.72, shaft, colour, 3),
        rect(x + w - 24, mid + shaft / 2, 9, h * 0.34, colour),
        rect(x + w - 11, mid + shaft / 2, 9, h * 0.24, colour),
      ];
    }
    case 'comb': {
      const teeth: SVGElement[] = [rect(x, y, w, h * 0.34, colour, 6)];
      for (let at = x + 5; at < x + w - 6; at += 11)
        teeth.push(rect(at, y + h * 0.3, 5.5, h * 0.7, colour, 2));
      return teeth;
    }
    case 'toothbrush': {
      const bristles: SVGElement[] = [];
      for (let at = x + w * 0.8; at < x + w - 5; at += 8)
        bristles.push(rect(at, y, 4.5, h * 0.42, '#bfe3f2', 2));
      return [
        rect(x, mid, w * 0.74, h * 0.36, colour, h * 0.18),
        shape(
          `M${x + w * 0.7},${mid} L${x + w * 0.8},${y + h * 0.36} L${x + w},${y + h * 0.36} ` +
            `L${x + w},${y + h * 0.72} L${x + w * 0.74},${mid + h * 0.36} Z`,
          colour,
        ),
        ...bristles,
      ];
    }
    case 'ribbon': {
      const wave = h * 0.22;
      const band = h * 0.56;
      return [
        shape(
          `M${x},${y + wave} C${x + w * 0.3},${y - wave} ${x + w * 0.6},${y + band} ` +
            `${x + w},${y + wave} L${x + w - 13},${y + wave + band / 2} L${x + w},${y + wave + band} ` +
            `C${x + w * 0.6},${y + band * 2} ${x + w * 0.3},${y + wave} ${x},${y + wave + band} Z`,
          colour,
        ),
      ];
    }
  }
}

/** How high the thing is drawn, in picture units. */
export const heightOf = ({ thing, build }: LengthObject): number =>
  Math.min(54, THICKNESS[thing] * (build === 'thick' ? 1.55 : build === 'thin' ? 0.55 : 1));

/** The thing drawn with its left end at `left`, centred on `middle`, `unit` picture units a cm. */
export function drawLengthObject(
  object: LengthObject,
  left: number,
  middle: number,
  unit: number,
): SVGElement {
  const height = heightOf(object);
  const width = object.length * unit;
  const group = svgEl('g', {
    class: `g1-length-object g1-length-object--${object.thing}`,
    'data-thing': object.thing,
    'data-left': left,
    'data-right': left + width,
    'data-height': height,
  });
  group.append(...parts(object, left, middle - height / 2, width, height));
  return group;
}
