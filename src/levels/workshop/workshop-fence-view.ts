// Fence board (chu vi): the garden outline with its side labels; each side is a button (a wide
// invisible hit stroke, so a finger finds it) and "Đi tiếp" walks the next side. Walked sides
// light up and the walk is written as a sum the child finishes. A wall side has no fence.
import type { GeoScene } from '../../geometry/geo-scene-types';
import { createUiButton } from '../../ui/kit/ui-button';
import { type FenceLine, nearestFenceSide } from './nearest-fence-side';
import { fenceSides, WorkshopFenceWalk } from './workshop-fence-walk';
import {
  fenceLabelPoint,
  label,
  outlinePolygon,
  type Pt,
  shapeOutline,
  sideLabel,
  svgEl,
  svgRoot,
} from './workshop-shape-svg';
import type { WorkshopStrings } from './workshop-strings';

export interface FenceView {
  readonly element: HTMLElement;
  readonly walk: WorkshopFenceWalk;
  walkNext(): void;
}

export function sideText(scene: GeoScene, length: number, known: boolean): string {
  const unit = scene.kind === 'rect' ? scene.unit : 'cm';
  return known ? `${length} ${unit}` : '?';
}

/** Where on the picture a finger or the mouse came down; null when there is no such place. */
function placeOnPicture(svg: SVGSVGElement, e: MouseEvent): Pt | null {
  const toPicture = e.detail > 0 ? svg.getScreenCTM?.()?.inverse() : undefined;
  if (!toPicture) return null;
  const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(toPicture);
  return [x, y];
}

export function createFenceView(scene: GeoScene, ws: WorkshopStrings): FenceView {
  const element = document.createElement('div');
  element.className = 'workshop-fence';
  const outline = shapeOutline(scene);
  const svg = svgRoot(outline.width, outline.height, ws('board'));
  svg.append(outlinePolygon(outline, 'ws-garden', scene));
  const walk = new WorkshopFenceWalk(fenceSides(scene));
  const line = document.createElement('p');
  line.className = 'workshop-walk';
  line.setAttribute('aria-live', 'polite');
  const sides: SVGGElement[] = [];
  const lines: FenceLine[] = [];

  const render = (): void => {
    walk.sides.forEach((_, i) => {
      sides[i]?.classList.toggle('walked', walk.walked.includes(i));
    });
    line.textContent = walk.complete
      ? `${ws('walked', { expr: walk.expression() })} · ${ws('walkDone')}`
      : walk.walked.length > 0
        ? ws('walked', { expr: walk.expression() })
        : ws('walkedNone');
    nextButton.disabled = walk.complete;
    element.dataset.walked = walk.walked.join(',');
  };

  walk.sides.forEach((side, i) => {
    const c = outline.corners;
    const [a, b] = [c[i] as Pt, c[(i + 1) % c.length] as Pt];
    const seg = { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
    const g = svgEl('g', { class: side.wall ? 'ws-side ws-wall' : 'ws-side', 'data-side': i });
    g.append(svgEl('line', { ...seg, class: 'ws-side__line' }));
    const text = side.wall ? ws('wall') : sideText(scene, side.length, side.known);
    if (!side.wall) {
      g.prepend(svgEl('line', { ...seg, class: 'ws-side__hit' }));
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', side.known ? ws('side', { len: text }) : ws('sideUnknown'));
      lines.push({ side: i, from: a, to: b });
      const go = (chosen: number) => {
        if (walk.walk(chosen)) render();
      };
      g.addEventListener('click', (e) => {
        const place = placeOnPicture(svg, e);
        go(place ? nearestFenceSide(place, lines, i) : i);
      });
      g.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        go(i);
      });
    }
    g.append(sideLabel(outline, i, text, fenceLabelPoint(scene, outline, i)));
    sides.push(g);
    svg.append(g);
  });
  if (scene.kind === 'rect' && scene.gate) {
    const c = outline.corners;
    const [bl, br] = [c[3] as Pt, c[2] as Pt];
    const mid = (bl[0] + br[0]) / 2;
    svg.append(
      svgEl('rect', { x: mid - 14, y: bl[1] - 4, width: 28, height: 8, class: 'ws-gate' }),
      label(
        [mid, bl[1] - 16],
        ws(scene.path ? 'path' : 'gate', { g: scene.gate }),
        'ws-label ws-label--small ws-gate-label',
      ),
    );
  }

  const nextButton = createUiButton({
    label: `${ws('walkNext')} →`,
    variant: 'secondary',
    onClick: () => view.walkNext(),
  });
  nextButton.classList.add('secondary', 'workshop-walk-next');
  element.append(svg, line, nextButton);
  const view: FenceView = {
    element,
    walk,
    walkNext() {
      if (walk.walkNext() >= 0) render();
    },
  };
  render();
  return view;
}
