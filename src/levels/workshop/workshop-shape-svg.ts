// SVG drawing helpers for the workshop board: an element factory and the outline of a rectangle
// or a labelled polygon (side labels outside each side). Side-polygons are not to scale (the
// book's own drawings are not either); rectangles keep their proportions within limits.
import type { GeoScene } from '../../geometry/geo-scene-types';

const NS = 'http://www.w3.org/2000/svg';

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

export function svgRoot(width: number, height: number, label: string): SVGSVGElement {
  return svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'workshop-svg',
    role: 'img',
    'aria-label': label,
  });
}

export type Pt = readonly [number, number];

export interface ShapeOutline {
  /** Corners in order; side i joins corner i to corner i + 1. */
  readonly corners: readonly Pt[];
  readonly width: number;
  readonly height: number;
}

const W = 360;
/** A rectangle's longest sides; what is left of W beside it holds the side labels. */
const RECT_MAX = { w: 208, h: 96 };
const RECT_LEAST_H = 40;
// Above and below a shape only its labels need room. The frame ends there: any empty band makes
// the whole picture, numbers included, smaller wherever the height is short.
const ROOM_ABOVE = 40;
/** More than above: a gate pushes its side's label down (the practice dialog's fence). */
const ROOM_BELOW = 46;

/** Corners of a rectangle scene fitted into the board (very thin ones are thickened). */
function rectCorners(width: number, height: number): Pt[] {
  const scale = Math.min(RECT_MAX.w / width, RECT_MAX.h / height);
  const w = width * scale;
  const h = Math.max(height * scale, RECT_LEAST_H);
  const x = (W - w) / 2;
  return [
    [x, ROOM_ABOVE],
    [x + w, ROOM_ABOVE],
    [x + w, ROOM_ABOVE + h],
    [x, ROOM_ABOVE + h],
  ];
}

/** The top corner carries no label. */
const TRIANGLE: Pt[] = [
  [100, 130],
  [290, 130],
  [190, 34],
];
const QUAD: Pt[] = [
  [96, 137],
  [294, 149],
  [272, 55],
  [124, 51],
];

const framed = (corners: readonly Pt[]): ShapeOutline => ({
  corners,
  width: W,
  height: Math.max(...corners.map(([, y]) => y)) + ROOM_BELOW,
});

export function shapeOutline(scene: GeoScene): ShapeOutline {
  if (scene.kind === 'rect') return framed(rectCorners(scene.width, scene.height));
  if (scene.kind === 'side-polygon') return framed(scene.sides.length === 3 ? TRIANGLE : QUAD);
  return { corners: [], width: W, height: 200 };
}

/** Midpoint of side i pushed out along the side's own normal (where its label goes).
 * The push covers the label's half-width across a vertical side and its half-height
 * across a horizontal one, so the side never runs through the text. */
export function sideLabelPoint(outline: ShapeOutline, i: number): Pt {
  const c = outline.corners;
  const a = c[i] as Pt;
  const b = c[(i + 1) % c.length] as Pt;
  const cx = c.reduce((s, p) => s + p[0], 0) / c.length;
  const cy = c.reduce((s, p) => s + p[1], 0) / c.length;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if ((mx - cx) * nx + (my - cy) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  const out = Math.abs(nx) * 34 + Math.abs(ny) * 18 + 4;
  return [mx + nx * out, my + ny * out];
}

/** Where the length of a fence side goes: a gate stands on the bottom side, its label below it. */
export function fenceLabelPoint(scene: GeoScene, outline: ShapeOutline, i: number): Pt {
  const [x, y] = sideLabelPoint(outline, i);
  return [x, scene.kind === 'rect' && scene.gate && i === 2 ? y + 8 : y];
}

/** A text label centred on `p`. */
export function label(
  p: Pt,
  text: string,
  className = 'ws-label',
  anchor: 'middle' | 'start' | 'end' = 'middle',
): SVGTextElement {
  return svgEl(
    'text',
    { x: p[0], y: p[1], class: className, 'text-anchor': anchor, 'dominant-baseline': 'middle' },
    text,
  );
}

/** The closed outline as one polygon. */
export function outlinePolygon(outline: ShapeOutline, className: string): SVGPolygonElement {
  return svgEl('polygon', {
    points: outline.corners.map((p) => p.join(',')).join(' '),
    class: className,
  });
}
