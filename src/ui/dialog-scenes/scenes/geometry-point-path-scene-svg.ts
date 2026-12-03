// Point-path pictures (Math plan Phase 10): polylines drawn to scale with their letters and
// side lengths, or loose points for "three points in a line". All positions come from the
// pure layout (geometry/point-path-layout.ts), which the generators already checked, so no
// label overlaps another label, a dot or a side.
import type { SceneBody } from '../../../geometry/geo-scene-types';
import { layoutPointPath } from '../../../geometry/point-path-layout';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { dsLabel, sceneRoot } from '../dialog-scene-svg';

type PointPath = Extract<SceneBody, { kind: 'point-path' }>;

function renderPointPath(scene: PointPath): SVGElement {
  const aria = scene.paths.length > 0 ? 'Đường gấp khúc' : 'Các điểm';
  const layout = layoutPointPath(scene);
  if (!layout) return sceneRoot(320, 60, aria);
  const svg = sceneRoot(layout.width, layout.height, aria);
  svg.dataset.paths = String(scene.paths.length);
  for (const [x1, y1, x2, y2] of layout.sides)
    svg.append(svgEl('line', { x1, y1, x2, y2, class: 'ds-line' }));
  for (const d of layout.dots)
    svg.append(svgEl('circle', { cx: d.x, cy: d.y, r: 4, class: 'ds-point' }));
  for (const l of layout.labels) svg.append(dsLabel(l.x, l.y, l.text));
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['point-path'],
  render(scene) {
    return renderPointPath(scene as PointPath);
  },
};
