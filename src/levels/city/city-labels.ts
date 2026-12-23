// Chips projected from 3D points into the level overlay: house numbers, parcel expressions,
// floor totals (hint 3) and the 5 + rest bands (hint 2). DOM text stays crisp and costs no draw
// calls; screen readers get the same text through the panel, so the chips are aria-hidden.
import { type Camera, Vector3 } from 'three';
import { type CityLabel, placeChips, type Size } from './city-chip-places';

const projected = new Vector3();

export class CityLabels {
  readonly root = document.createElement('div');
  private labels: readonly CityLabel[] = [];
  /** Measured once: a chip keeps its size until its text or the screen changes. */
  private sizes: readonly Size[] | undefined;
  private width = 1;
  private height = 1;
  private camera: Camera | undefined;

  constructor(parent: HTMLElement) {
    this.root.className = 'city-labels';
    this.root.setAttribute('aria-hidden', 'true');
    parent.append(this.root);
  }

  setSize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.sizes = undefined;
  }

  set(labels: readonly CityLabel[]): void {
    this.labels = labels;
    this.sizes = undefined;
    this.root.replaceChildren(
      ...labels.map((label) => {
        const chip = document.createElement('span');
        chip.className = `city-chip city-chip--${label.kind}`;
        chip.textContent = label.text;
        if (label.id) chip.dataset.id = label.id;
        return chip;
      }),
    );
    if (this.camera) this.place(this.camera);
  }

  /** Positions the chips for `camera` (call after the camera, the canvas or a 3D point moved). */
  place(camera: Camera): void {
    this.camera = camera;
    camera.updateMatrixWorld();
    const chips = [...this.root.children] as HTMLElement[];
    this.sizes ??= chips.map((chip) => ({ width: chip.offsetWidth, height: chip.offsetHeight }));
    const spots = placeChips(this.labels, this.sizes, ({ x, y, z }) => {
      projected.set(x, y, z).project(camera);
      return {
        x: ((projected.x + 1) / 2) * this.width,
        y: ((1 - projected.y) / 2) * this.height,
      };
    });
    spots.forEach(({ x, y }, i) => {
      const chip = chips[i];
      if (chip) chip.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  }

  destroy(): void {
    this.root.remove();
  }
}
