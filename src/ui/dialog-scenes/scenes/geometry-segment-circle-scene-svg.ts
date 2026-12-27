// Geometry segment + circle pictures (phase 04): the line and the labelled points only —
// no length is ever written on the picture (the tier-2 midpoint question asks for it).
import type { SceneBody } from '../../../geometry/geo-scene-types';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { dsLabel, polar, sceneRoot } from '../dialog-scene-svg';

type Segment = Extract<SceneBody, { kind: 'segment' }>;
type Circle = Extract<SceneBody, { kind: 'circle' }>;
type CircleRow = Extract<SceneBody, { kind: 'circle-row' }>;

function renderSegment(scene: Segment): SVGElement {
  const svg = sceneRoot(320, 110, 'Đoạn thẳng');
  const x0 = 20;
  const x1 = 300;
  const y = 55;
  const scale = (x1 - x0) / scene.length;
  svg.append(svgEl('line', { x1: x0, y1: y, x2: x1, y2: y, class: 'ds-line' }));
  for (const p of scene.points) {
    const px = x0 + p.at * scale;
    svg.append(
      svgEl('line', { x1: px, y1: y - 8, x2: px, y2: y + 8, class: 'ds-line' }),
      svgEl('circle', { cx: px, cy: y, r: 4, class: 'ds-point' }),
      dsLabel(px, 30, p.label),
    );
  }
  return svg;
}

/** Math plan Phase 11: the square the circle fits in (drawn first, under it), corners from the top
 * left, clockwise, each letter just outside its corner. */
function drawSquareAround(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  r: number,
  letters: readonly string[],
): void {
  const square = svgEl('rect', {
    x: cx - r,
    y: cy - r,
    width: 2 * r,
    height: 2 * r,
    class: 'ds-shape',
  });
  svg.append(square);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const;
  letters.forEach((l, i) => {
    const [sx, sy] = corners[i] as readonly [number, number];
    svg.append(dsLabel(cx + sx * (r + 12), cy + sy * (r + 12), l));
  });
}

function renderCircle(scene: Circle): SVGElement {
  const svg = sceneRoot(280, 280, 'Hình tròn');
  const [cx, cy, r] = [140, 140, 105];
  if (scene.square) drawSquareAround(svg, cx, cy, r, scene.square);
  const at = new Map<string, readonly [number, number]>();
  for (const p of scene.points)
    at.set(p.label, p.angleDeg === null ? [cx, cy] : polar(cx, cy, r, p.angleDeg));
  for (const [a, b] of scene.segments) {
    const pa = at.get(a);
    const pb = at.get(b);
    if (!pa || !pb) continue;
    svg.append(svgEl('line', { x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], class: 'ds-line' }));
  }
  svg.append(svgEl('circle', { cx, cy, r, class: 'ds-circle' }));
  // The centre letter sits in the widest gap between the segments that leave
  // the centre, so no radius or diameter runs through it.
  const segPts = scene.segments.flatMap(([a, b]) => {
    const pa = at.get(a);
    const pb = at.get(b);
    return pa && pb ? [[pa, pb] as const] : [];
  });
  const distToSeg = (
    px: number,
    py: number,
    a: readonly [number, number],
    b: readonly [number, number],
  ) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(
      0,
      Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1)),
    );
    return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
  };
  let centreAt: readonly [number, number] = [cx - 16, cy - 16];
  let bestGap = -1;
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const px = cx + 22 * Math.cos(a);
    const py = cy - 22 * Math.sin(a);
    const gap = Math.min(...segPts.map(([p, q]) => distToSeg(px, py, p, q)), 99);
    if (gap > bestGap) {
      bestGap = gap;
      centreAt = [px, py];
    }
  }
  for (const p of scene.points) {
    const [px, py] = at.get(p.label) as readonly [number, number];
    svg.append(svgEl('circle', { cx: px, cy: py, r: 4, class: 'ds-point' }));
    if (p.angleDeg === null) {
      svg.append(dsLabel(...centreAt, p.label));
      continue;
    }
    const [lx, ly] = polar(cx, cy, r + 18, p.angleDeg);
    const letter = dsLabel(lx, ly, p.label, 'middle', 'ds-rim-letter');
    // The way out from the centre, for the sheet: letters grown for a small screen move off the line.
    const [nx, ny] = polar(0, 0, 1, p.angleDeg);
    letter.setAttribute('style', `--nx:${nx.toFixed(3)};--ny:${ny.toFixed(3)}`);
    svg.append(letter);
  }
  return svg;
}

function renderCircleRow(scene: CircleRow): SVGElement {
  const r = 28;
  const edge = 6;
  const cy = edge + r;
  const svg = sceneRoot(2 * (edge + scene.count * r), 2 * cy, 'Hàng hình tròn');
  for (let i = 0; i < scene.count; i++) {
    // They touch, as the story says: the row is as long as its diameters together.
    const cx = edge + r + 2 * r * i;
    svg.append(svgEl('circle', { cx, cy, r, class: 'ds-circle' }));
    if (i === 0) {
      // The length sits inside the circle, just above the radius segment it
      // names — above the circle it would read as the whole width.
      svg.append(
        svgEl('line', { x1: cx, y1: cy, x2: cx + r, y2: cy, class: 'ds-line' }),
        dsLabel(cx + 2, cy - 10, `${scene.radius} cm`, 'middle', 'ds-label--small'),
      );
    }
  }
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['segment', 'circle', 'circle-row'],
  render(scene) {
    if (scene.kind === 'segment') return renderSegment(scene);
    if (scene.kind === 'circle') return renderCircle(scene);
    return renderCircleRow(scene as CircleRow);
  },
};
