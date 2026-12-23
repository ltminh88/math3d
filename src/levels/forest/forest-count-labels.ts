// Small count chips floating over each friend or basket (projected from 3D). After "check" they
// carry a shape as well as a colour (▲ too many, ▼ too few, ✓ right), never colour alone. They
// are as large as the distance to the neighbour allows, so none covers another's count.
import { type Camera, Vector3 } from 'three';
import type { GroundPoint } from '../../core/input/interaction-types';
import type { ShareMark } from './sharing-model';

export interface CountLabel {
  readonly anchor: GroundPoint;
  readonly height: number;
  readonly text: string;
  readonly ariaLabel: string;
}

const MARK_SYMBOL: Record<ShareMark, string> = { ok: '✓', tooMany: '▲', tooFew: '▼' };
const projected = new Vector3();

/** The sizes in forest-labels-celebration-responsive.css, each with the distance between two
 *  neighbours it needs (CSS px): its widest count, "✓ 10" or "10", and a little air. */
const SIZES = [
  ['wide', 60],
  ['stacked', 42],
  ['small', 30],
] as const;

export type CountSize = (typeof SIZES)[number][0] | 'least';

/** How large the counts may be when the nearest two stand `apart` CSS px from each other. */
export const countSize = (apart: number): CountSize =>
  SIZES.find(([, needs]) => apart >= needs)?.[0] ?? 'least';

export class ForestCountLabels {
  readonly root = document.createElement('div');
  private labels: readonly CountLabel[] = [];
  private width = 1;
  private height = 1;
  private camera: Camera | undefined;

  constructor(parent: HTMLElement) {
    this.root.className = 'forest-labels';
    parent.append(this.root);
  }

  setSize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
  }

  /** Replaces the chips; `marks` (from a check) adds the shape markers. */
  set(labels: readonly CountLabel[], marks: readonly ShareMark[] = []): void {
    this.labels = labels;
    this.root.replaceChildren(
      ...labels.map((label, i) => {
        const chip = document.createElement('span');
        chip.className = 'forest-chip';
        const mark = marks[i];
        if (mark) {
          chip.classList.add(mark);
          chip.dataset.mark = mark;
        }
        chip.textContent = mark ? `${MARK_SYMBOL[mark]} ${label.text}` : label.text;
        chip.setAttribute('aria-label', label.ariaLabel);
        return chip;
      }),
    );
    if (this.camera) this.place(this.camera);
  }

  /** Positions the chips for `camera` (call after the camera or the canvas changed). */
  place(camera: Camera): void {
    this.camera = camera;
    camera.updateMatrixWorld();
    let apart = Number.POSITIVE_INFINITY;
    let last = Number.NEGATIVE_INFINITY;
    this.labels.forEach((label, i) => {
      const chip = this.root.children[i] as HTMLElement | undefined;
      if (!chip) return;
      projected.set(label.anchor.x, label.height, label.anchor.z).project(camera);
      const x = ((projected.x + 1) / 2) * this.width;
      const y = ((1 - projected.y) / 2) * this.height;
      chip.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      apart = Math.min(apart, Math.abs(x - last));
      last = x;
    });
    this.root.dataset.size = countSize(apart);
  }
}
