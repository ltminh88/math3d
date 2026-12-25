// DOM over the board, projected from 3D points every frame: letter/size chips (aria-hidden, crisp,
// no draw calls) and the tap targets, real <button>s of at least 48 px over each point, corner,
// shape or block. Buttons give touch, mouse and keyboard (arrows + Enter) the same path, so no
// step needs a drag or a precise tap on a small 3D point (WCAG 2.5.7, 2.5.8).
import { type Camera, Matrix4, Vector3 } from 'three';
import { BlockLengths, centreOn } from './valley-block-lengths';
import type { Point } from './valley-edge-chips';
import { BOARD } from './valley-layout-constants';
import type { ValleyChip, ValleyTarget } from './valley-layout-types';

const projected = new Vector3();

export interface TargetLook {
  /** The found target (gold ring). */
  picked: string | null;
  /** Card options chosen (shapes, blocks). */
  selected: ReadonlySet<string>;
  /** Tested corners: true ✓ (ê-ke fits), false ✗. */
  tested: ReadonlyMap<string, boolean>;
  actionDone: boolean;
  /** Targets take taps (false once the round is over). */
  active: boolean;
}

interface Placed {
  el: HTMLElement;
  x: number;
  y: number;
  z: number;
}

export class ValleyLabels {
  readonly root = document.createElement('div');
  private readonly chipLayer = document.createElement('div');
  private readonly targetLayer = document.createElement('div');
  private placed: Placed[] = [];
  private readonly lengths = new BlockLengths();
  private chips: { chip: ValleyChip; el: HTMLElement; width: number; height: number }[] = [];
  private targets: { target: ValleyTarget; el: HTMLButtonElement }[] = [];
  private width = 1;
  private height = 1;
  /** The view the DOM was last placed for: a still camera writes nothing. */
  private readonly lastWorld = new Matrix4();
  private readonly lastProjection = new Matrix4();
  private lastTurned = 0;
  private stale = true;

  constructor(
    parent: HTMLElement,
    private readonly nameOf: (target: ValleyTarget) => string,
    private readonly onTap: (id: string) => void,
  ) {
    this.root.className = 'valley-board-dom';
    this.chipLayer.className = 'valley-chips';
    this.chipLayer.setAttribute('aria-hidden', 'true');
    this.targetLayer.className = 'valley-targets';
    this.root.append(this.chipLayer, this.targetLayer);
    parent.prepend(this.root);
  }

  /** Whether every mark stands at its place: not from a new question or size to the next frame. */
  get standing(): boolean {
    return !this.stale;
  }

  setSize(width: number, height: number): void {
    const nextWidth = Math.max(1, width);
    const nextHeight = Math.max(1, height);
    // A turned phone may set the chips in another size: measure them again.
    if (nextWidth !== this.width || nextHeight !== this.height)
      for (const entry of this.chips) entry.width = 0;
    this.width = nextWidth;
    this.height = nextHeight;
    this.stale = true;
  }

  setRound(chips: readonly ValleyChip[], targets: readonly ValleyTarget[]): void {
    // Nothing stands anywhere yet: unplaced, every mark would stack in the top-left corner
    // until the next frame places it. They show once placed (place()).
    this.root.style.visibility = 'hidden';
    this.chips = chips.map((chip) => {
      const el = document.createElement('span');
      el.className = `valley-chip valley-chip--${chip.kind}`;
      el.textContent = chip.text;
      return { chip, el, width: 0, height: 0 };
    });
    this.targets = targets.map((target) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `valley-target valley-target--${target.kind}`;
      el.dataset.target = target.id;
      // A double tap on a stone is one choice: a wrong one is one miss (next-step-rests.ts).
      el.dataset.doubleTap = 'once';
      el.setAttribute('aria-label', this.nameOf(target));
      el.addEventListener('click', () => this.onTap(target.id));
      return { target, el };
    });
    this.stale = true;
    this.chipLayer.replaceChildren(...this.chips.map((c) => c.el));
    this.targetLayer.replaceChildren(...this.targets.map((t) => t.el));
    this.lengths.clear();
    this.placed = [];
    for (const { chip, el } of this.chips)
      if (chip.edge) this.lengths.add(el, chip.edge);
      else this.placed.push({ el, x: chip.at[0], y: 0.35, z: chip.at[1] });
    for (const { target, el } of this.targets) {
      const y = target.y === undefined ? 0.2 : BOARD.top + target.y;
      this.placed.push({ el, x: target.at[0], y, z: target.at[1] });
    }
  }

  /** Classes and marks from the board state (focus survives: buttons are kept). */
  refresh(look: TargetLook): void {
    for (const entry of this.chips) {
      const hidden = !!entry.chip.afterAction && !look.actionDone;
      // Shown again after being hidden: its size is measured once more in place().
      if (entry.el.hidden && !hidden) entry.width = 0;
      entry.el.hidden = hidden;
    }
    for (const { target, el } of this.targets) {
      const tested = look.tested.get(target.id);
      el.classList.toggle('is-picked', look.picked === target.id);
      el.classList.toggle('is-selected', !!target.option && look.selected.has(target.option));
      el.classList.toggle('is-fit', tested === true);
      el.classList.toggle('is-miss', tested === false);
      el.textContent = tested === undefined ? '' : tested ? '✓' : '✗';
      el.disabled = !look.active;
      if (target.option) el.setAttribute('aria-pressed', String(look.selected.has(target.option)));
    }
  }

  /** The target buttons in board order (keyboard arrows walk them). */
  buttons(): HTMLButtonElement[] {
    return this.targets.map((t) => t.el);
  }

  /** Positions chips and targets for `camera` and blocks turned by `turned` (radians) on their way
   *  to `goal`, after either or the canvas has changed. */
  place(camera: Camera, turned = 0, goal = turned): void {
    camera.updateMatrixWorld();
    const still =
      this.lastWorld.equals(camera.matrixWorld) &&
      this.lastProjection.equals(camera.projectionMatrix) &&
      this.lastTurned === turned;
    if (still && !this.stale) return;
    this.lastWorld.copy(camera.matrixWorld);
    this.lastProjection.copy(camera.projectionMatrix);
    this.lastTurned = turned;
    if (this.stale) this.lengths.measure();
    this.stale = false;
    for (const p of this.placed) centreOn(p.el, this.onScreen(camera, p.x, p.y, p.z));
    // The letters stand first: a length goes out past its block's letter, never over it.
    // A letter is measured once, when it is new or shown again: reading its size every
    // frame, right after moving it, made the browser lay the page out every frame.
    const letters = this.chips
      .filter(({ chip }) => !chip.edge)
      .map((entry) => {
        if (!entry.width && !entry.el.hidden)
          [entry.width, entry.height] = [entry.el.offsetWidth, entry.el.offsetHeight];
        return {
          ...this.onScreen(camera, entry.chip.at[0], 0.35, entry.chip.at[1]),
          width: entry.width,
          height: entry.height,
        };
      })
      .filter(({ width }) => width > 0);
    this.lengths.place(
      turned,
      (x, y, z) => this.onScreen(camera, x, BOARD.top + y, z),
      goal,
      letters,
    );
    this.root.style.visibility = '';
  }

  private onScreen(camera: Camera, x: number, y: number, z: number): Point {
    projected.set(x, y, z).project(camera);
    return {
      x: ((projected.x + 1) / 2) * this.width,
      y: ((1 - projected.y) / 2) * this.height,
    };
  }

  clear(): void {
    this.root.style.visibility = 'hidden';
    this.chipLayer.replaceChildren();
    this.targetLayer.replaceChildren();
    this.chips = [];
    this.targets = [];
    this.placed = [];
    this.lengths.clear();
  }

  destroy(): void {
    this.root.remove();
  }
}
