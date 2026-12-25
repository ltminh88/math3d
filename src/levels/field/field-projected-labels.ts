// A few DOM labels pinned to 3D points (the plot's equation, skip-count numbers per row).
// Positions are recomputed when the layout or the canvas size changes, never every frame.
import type { Camera, Vector3 } from 'three';

export interface PinnedLabel {
  readonly text: string;
  readonly at: Vector3;
  readonly className?: string;
  /**
   * `top`: the label hangs below its point (the equation under the plot, never over cells);
   * `right`: it ends at its point (the number of a row, before its stake and its plants).
   */
  readonly anchor?: 'center' | 'top' | 'right';
}

export interface ProjectedLabels {
  set(labels: readonly PinnedLabel[]): void;
  /**
   * Re-projects every label (call after resize, layout or camera changes). `floor` is where the
   * panel under the plot begins: a label whose digits it reaches is left out.
   */
  place(camera: Camera, width: number, height: number, floor?: number): void;
  hide(hidden: boolean): void;
}

/** Down to which part of a label its digits reach; below them there is only its padding. */
const DIGITS_END = 0.7;

export function createProjectedLabels(parent: HTMLElement): ProjectedLabels {
  const layer = document.createElement('div');
  layer.className = 'field-labels';
  layer.setAttribute('aria-hidden', 'true');
  parent.prepend(layer);
  let current: { label: PinnedLabel; node: HTMLElement }[] = [];
  let last: { camera: Camera; width: number; height: number; floor: number } | null = null;

  const place = (camera: Camera, width: number, height: number, floor = height): void => {
    last = { camera, width, height, floor };
    camera.updateMatrixWorld();
    const spots = current.map(({ label, node }) => {
      const p = label.at.clone().project(camera);
      node.hidden = p.z > 1;
      return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
    });
    const sizes = current.map(({ node }) => ({ wide: node.offsetWidth, high: node.offsetHeight }));
    const widest = Math.max(0, ...sizes.map(({ wide }) => wide));
    const highest = Math.max(0, ...sizes.map(({ high }) => high));
    const closest = Math.min(...spots.slice(1).map(({ y }, i) => y - (spots[i]?.y ?? 0)));
    // Rows drawn closer together than their numbers are high: the numbers take turns in as many
    // columns as that needs. None leaves the screen: zoomed in, the rows start outside it.
    const columns = Math.max(1, Math.ceil(highest / closest));
    const centres = current.map(({ label }, i) => {
      const spot = spots[i];
      const size = sizes[i];
      if (!spot || !size) return 0;
      const middle = spot.x - (label.anchor === 'right' ? size.wide / 2 : 0);
      return middle - (i % columns) * (widest + 2);
    });
    // Columns that would fall off the left edge move the whole set right instead of piling
    // up on the edge: zoomed out, the plot stands left of centre and the numbers keep apart.
    // A label whose point is off the screen (zoomed in) does not drag the set with it.
    const shift = Math.max(
      0,
      ...centres.map((x, i) =>
        spots[i] && spots[i].x >= 0 && spots[i].x <= width ? (sizes[i]?.wide ?? 0) / 2 - x : 0,
      ),
    );
    for (const [i, { label, node }] of current.entries()) {
      const [spot, size] = [spots[i], sizes[i]];
      if (!spot || !size) continue;
      const x = Math.max(size.wide / 2, (centres[i] ?? 0) + shift);
      const top = spot.y - (label.anchor === 'top' ? 0 : size.high / 2);
      if (top + size.high * DIGITS_END > floor) node.hidden = true;
      node.style.transform = `translate(${x}px, ${spot.y}px) translate(-50%, ${label.anchor === 'top' ? '0' : '-50%'})`;
    }
  };

  return {
    set(labels) {
      layer.replaceChildren();
      current = labels.map((label) => {
        const node = document.createElement('span');
        node.className = `field-label ${label.className ?? ''}`.trim();
        node.textContent = label.text;
        layer.append(node);
        return { label, node };
      });
      if (last) place(last.camera, last.width, last.height, last.floor);
    },
    place,
    hide(hidden) {
      layer.hidden = hidden;
    },
  };
}
