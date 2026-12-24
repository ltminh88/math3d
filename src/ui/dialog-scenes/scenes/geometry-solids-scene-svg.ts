// Solids as simple isometric boxes (phase 04): the valley shows them in 3D, the dialog
// draws the same edges (dims are BoxGeometry(w, h, d) in cm) so equal edges look equal.
// Math plan Phase 11: a cylinder (top ellipse + body) and a sphere (shaded disc + equator,
// its back half dashed); round solids have no edges, so no length is written on them.
import type { SceneBody } from '../../../geometry/geo-scene-types';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { dsLabel, sceneRoot } from '../dialog-scene-svg';

type Solids = Extract<SceneBody, { kind: 'solids' }>;

/** One box: front face w×h, depth offset up-right; edge lengths labelled in cm. */
function drawBox(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  dims: readonly number[],
  target: number,
  cellW: number,
  cellH: number,
): void {
  const [w, h, d] = dims as readonly [number, number, number];
  // The box shrinks until its three labels fit inside the cell: the height
  // label on the left, the depth label on the right, the width label below
  // (clear of the next cell's letter). A label outside its cell reads as the
  // neighbouring solid's measure.
  const sc = Math.min(
    target / Math.max(w, h, d),
    (cellW - 88) / (w + d * 0.55),
    (cellH - 58) / (h + d * 0.4),
  );
  const [fw, fh, fd] = [w * sc, h * sc, d * sc];
  const [dx, dy] = [fd * 0.55, -fd * 0.4];
  const x = cx - (fw + dx) / 2;
  const y = cy - (fh - dy) / 2 - dy;
  const top = `${x},${y} ${x + fw},${y} ${x + fw + dx},${y + dy} ${x + dx},${y + dy}`;
  const side = `${x + fw},${y} ${x + fw + dx},${y + dy} ${x + fw + dx},${y + fh + dy} ${x + fw},${y + fh}`;
  svg.append(
    svgEl('polygon', { points: top, class: 'ds-solid-top' }),
    svgEl('polygon', { points: side, class: 'ds-solid-side' }),
    svgEl('rect', { x, y, width: fw, height: fh, class: 'ds-solid-front' }),
    dsLabel(x + fw / 2, y + fh + 16, `${w} cm`, 'middle', 'ds-solid-dim ds-solid-dim--w'),
    dsLabel(x - 8, y + fh / 2, `${h} cm`, 'end', 'ds-solid-dim ds-solid-dim--h'),
    dsLabel(x + fw + dx + 6, y + dy / 2, `${d} cm`, 'start', 'ds-solid-dim ds-solid-dim--d'),
  );
}

/** Cylinder of diameter d, height h: the body with its front bottom curve, then the top. */
function drawCylinder(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  dims: readonly number[],
  target: number,
): void {
  const [d, h] = dims as readonly [number, number];
  const sc = target / Math.max(d, h);
  const [rx, hh] = [(d * sc) / 2, h * sc];
  const ry = rx * 0.3;
  const [top, bottom] = [cy - hh / 2, cy + hh / 2];
  const body = `M${cx - rx},${top} L${cx - rx},${bottom} A${rx},${ry} 0 0 0 ${cx + rx},${bottom} L${cx + rx},${top} Z`;
  svg.append(
    svgEl('path', { d: body, class: 'ds-solid-side' }),
    svgEl('ellipse', { cx, cy: top, rx, ry, class: 'ds-solid-top' }),
  );
}

/** Sphere of diameter d: a disc and its equator (front half solid, back half dashed). */
function drawSphere(svg: SVGSVGElement, cx: number, cy: number, target: number): void {
  const r = target / 2;
  const ry = r * 0.3;
  const half = (sweep: 0 | 1, dash: string) =>
    svgEl('path', {
      d: `M${cx - r},${cy} A${r},${ry} 0 0 ${sweep} ${cx + r},${cy}`,
      class: 'ds-solid-equator',
      fill: 'none',
      stroke: '#5a4632',
      'stroke-width': 2,
      'stroke-dasharray': dash,
    });
  svg.append(
    svgEl('circle', { cx, cy, r, class: 'ds-solid-front' }),
    half(1, '5 4'),
    half(0, 'none'),
  );
}

function drawSolid(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  solid: Solids['solids'][number],
  target: number,
  cellW: number,
  cellH: number,
): void {
  if (solid.solid === 'cylinder') drawCylinder(svg, cx, cy, solid.dims, target);
  else if (solid.solid === 'sphere') drawSphere(svg, cx, cy, target);
  else drawBox(svg, cx, cy, solid.dims, target, cellW, cellH);
}

function renderSolids(scene: Solids): SVGElement {
  const svg = sceneRoot(320, 284, 'Khối');
  const single = scene.solids.length === 1;
  scene.solids.forEach((solid, i) => {
    const cell = single
      ? { x: 0, y: 0, w: 320, h: 280 }
      : { x: (i % 2) * 160, y: Math.floor(i / 2) * 140, w: 160, h: 140 };
    const cx = cell.x + cell.w / 2;
    const cy = cell.y + cell.h / 2 + 6;
    drawSolid(svg, cx, cy, solid, single ? 110 : 56, cell.w, cell.h);
    svg.append(dsLabel(cx, cell.y + 16, solid.label));
  });
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['solids'],
  render(scene) {
    return renderSolids(scene as Solids);
  },
};
