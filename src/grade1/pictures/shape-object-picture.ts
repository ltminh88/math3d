// A real thing drawn large, for the child to say its shape: a plate, a book, a flag. The drawing
// keeps the thing's own outline plain, and its label names the thing, never its shape.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { wordsParam } from '../grade1-block-words';
import { renderGrade1Prompt } from '../grade1-words';
import { objectKey } from '../shapes-and-place/shape-names';
import type { DrawGrade1Picture } from './grade1-picture';
import type { ShapeObjectScene } from './grade1-scenes';
import './shapes-and-place.css';

const body = (tag: 'circle' | 'rect' | 'polygon', attrs: Record<string, string | number>) =>
  svgEl(tag, { ...attrs, class: 'g1-flat-shape__body' });
const detail = (d: string) => svgEl('path', { d, class: 'g1-shape-object__detail' });
const ring = (cx: number, cy: number, r: number) =>
  svgEl('circle', { cx, cy, r, class: 'g1-shape-object__detail' });

/** Each thing in a box of 360 by 300, its outline first. */
const DRAWINGS: Readonly<Record<string, () => SVGGElement>> = {
  plate: () =>
    group(body('circle', { cx: 180, cy: 150, r: 118, fill: '#f2a007' }), ring(180, 150, 76)),
  coin: () =>
    group(
      body('circle', { cx: 180, cy: 150, r: 108, fill: '#f2a007' }),
      ring(180, 150, 84),
      detail(
        'M180 96 L196 134 L236 134 L204 158 L216 198 L180 174 L144 198 L156 158 L124 134 L164 134 Z',
      ),
    ),
  wheel: () =>
    group(
      body('circle', { cx: 180, cy: 150, r: 118, fill: '#2e86de' }),
      ring(180, 150, 30),
      detail('M180 32 L180 268 M62 150 L298 150 M97 67 L263 233 M263 67 L97 233'),
    ),
  'wall-clock': () =>
    group(
      body('circle', { cx: 180, cy: 150, r: 118, fill: '#e84393' }),
      ring(180, 150, 96),
      detail('M180 150 L180 82 M180 150 L228 178'),
    ),
  book: () =>
    group(
      body('rect', { x: 105, y: 30, width: 150, height: 240, fill: '#1faa59' }),
      detail('M133 30 L133 270 M156 92 L232 92 M156 128 L232 128'),
    ),
  door: () =>
    group(
      body('rect', { x: 105, y: 24, width: 150, height: 252, fill: '#e4572e' }),
      ring(228, 156, 11),
      detail('M132 60 L228 60 L228 120 L132 120 Z M132 180 L228 180 L228 240 L132 240 Z'),
    ),
  phone: () =>
    group(
      body('rect', { x: 118, y: 30, width: 124, height: 240, fill: '#8854d0' }),
      detail('M138 66 L222 66 L222 222 L138 222 Z'),
      ring(180, 246, 9),
    ),
  board: () =>
    group(
      body('rect', { x: 42, y: 52, width: 276, height: 176, fill: '#1faa59' }),
      detail('M84 108 L276 108 M84 148 L228 148 M96 228 L72 282 M264 228 L288 282'),
    ),
  envelope: () =>
    group(
      body('rect', { x: 48, y: 66, width: 264, height: 168, fill: '#f2a007' }),
      detail('M48 66 L180 168 L312 66'),
    ),
  handkerchief: () =>
    group(
      body('rect', { x: 72, y: 42, width: 216, height: 216, fill: '#e84393' }),
      detail('M96 66 L264 66 L264 234 L96 234 Z'),
    ),
  'sticky-note': () =>
    group(
      body('rect', { x: 72, y: 42, width: 216, height: 216, fill: '#f2a007' }),
      detail('M104 108 L256 108 M104 148 L256 148 M104 188 L208 188'),
    ),
  'floor-tile': () =>
    group(
      body('rect', { x: 72, y: 42, width: 216, height: 216, fill: '#2e86de' }),
      detail('M180 78 L252 150 L180 222 L108 150 Z'),
    ),
  // Two straps each way, as a rice cake is tied, so it does not read as a window.
  'rice-cake': () =>
    group(
      body('rect', { x: 72, y: 42, width: 216, height: 216, fill: '#1faa59' }),
      detail('M132 42 L132 258 M228 42 L228 258 M72 108 L288 108 M72 192 L288 192'),
    ),
  flag: () =>
    group(
      body('polygon', { points: '96,36 300,108 96,180', fill: '#e4572e' }),
      detail('M96 24 L96 282'),
    ),
  roof: () =>
    group(
      body('polygon', { points: '180,42 324,222 36,222', fill: '#e4572e' }),
      detail('M108 222 L108 282 M252 222 L252 282 M84 282 L276 282'),
    ),
  'road-sign': () =>
    group(
      body('polygon', { points: '180,30 312,216 48,216', fill: '#f2a007' }),
      detail('M180 216 L180 282 M180 108 L180 162'),
      ring(180, 188, 7),
    ),
  tent: () =>
    group(
      body('polygon', { points: '180,36 330,258 30,258', fill: '#8854d0' }),
      detail('M180 132 L232 258 M180 132 L128 258'),
    ),
};

function group(...children: SVGElement[]): SVGGElement {
  const element = svgEl('g', {});
  element.append(...children);
  return element;
}

export const drawShapeObject: DrawGrade1Picture<ShapeObjectScene> = ({ object }) => {
  const draw = DRAWINGS[object];
  if (!draw) throw new Error(`grade 1: no shape object "${object}"`);
  const element = sceneRoot(
    360,
    300,
    renderGrade1Prompt({
      key: 'pictureOf',
      params: { thing: wordsParam(objectKey(object)) },
    }),
  );
  element.append(draw());
  return { element };
};
