// A few DOM labels pinned to 3D points (the plot's equation, skip-count numbers per row).
// Positions are recomputed when the layout or the canvas size changes, never every frame.
import type { Camera, Vector3 } from 'three';

export interface PinnedLabel {
  readonly text: string;
  readonly at: Vector3;
  readonly className?: string;
  /** `top`: the label hangs below its point (the equation under the plot, never over cells). */
  readonly anchor?: 'center' | 'top';
}

export interface ProjectedLabels {
  set(labels: readonly PinnedLabel[]): void;
  /** Re-projects every label (call after resize, layout or camera changes). */
  place(camera: Camera, width: number, height: number): void;
  hide(hidden: boolean): void;
}

export function createProjectedLabels(parent: HTMLElement): ProjectedLabels {
  const layer = document.createElement('div');
  layer.className = 'field-labels';
  layer.setAttribute('aria-hidden', 'true');
  parent.prepend(layer);
  let current: { label: PinnedLabel; node: HTMLElement }[] = [];
  let last: { camera: Camera; width: number; height: number } | null = null;

  const place = (camera: Camera, width: number, height: number): void => {
    last = { camera, width, height };
    camera.updateMatrixWorld();
    const spots = current.map(({ label, node }) => {
      const p = label.at.clone().project(camera);
      node.hidden = p.z > 1;
      return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
    });
    const sizes = current.map(({ node }) => ({ wide: node.offsetWidth, high: node.offsetHeight }));
    const widest = Math.max(0, ...sizes.map(({ wide }) => wide));
    for (const [i, { label, node }] of current.entries()) {
      const [spot, size, above] = [spots[i], sizes[i], spots[i - 1]];
      if (!spot || !size) continue;
      // Rows drawn closer together than their numbers are high: every other number steps aside,
      // as far as the screen goes.
      const crowded = i % 2 === 1 && above !== undefined && spot.y - above.y < size.high;
      const room = Math.max(0, spot.x - size.wide / 2);
      const x = spot.x - (crowded ? Math.min(widest + 2, room) : 0);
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
      if (last) place(last.camera, last.width, last.height);
    },
    place,
    hide(hidden) {
      layer.hidden = hidden;
    },
  };
}
