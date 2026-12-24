// Stone blocks of the solids rounds (B21): one mesh each, so a block can lift and turn. A plain
// block is blue stone; a lifted block (or the solids hint) shows each of its six faces in its own
// colour and turns slowly so the hidden faces come round; a block chosen on the card is gold.
// The ⟲/⟳ buttons turn every block where it stands: turning the whole board would shrink it and
// push the blocks, their letters and their lengths together.
import {
  BoxGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  type Scene,
} from 'three';
import { BOARD, VALLEY_COLORS as C, FACE_COLORS } from './valley-layout-constants';
import type { FigureLayout } from './valley-layout-types';

const LIFT = 0.9;
const SPIN = 0.6;
const TURN_STEP = Math.PI / 4;
const FULL_TURN = Math.PI * 2;

/** Box with a colour per vertex: all `color`, or one colour per face. */
function colouredBox(w: number, h: number, d: number): BoxGeometry {
  const geometry = new BoxGeometry(w, h, d);
  geometry.setAttribute('color', new Float32BufferAttribute(new Float32Array(24 * 3), 3));
  return geometry;
}

/** Reused by `paint`. It turns a colour as it is written into the light a vertex colour stands for:
 *  written straight into the vertices, every colour came out nearly white. */
const light = new Color();

function paint(geometry: BoxGeometry, faces: readonly number[] | number): void {
  const colors = geometry.getAttribute('color');
  for (let face = 0; face < 6; face++) {
    light.setHex(typeof faces === 'number' ? faces : (faces[face] as number));
    for (let v = 0; v < 4; v++) colors.setXYZ(face * 4 + v, light.r, light.g, light.b);
  }
  colors.needsUpdate = true;
}

interface Block {
  mesh: Mesh;
  height: number;
  lifted: boolean;
  /** How far it has spun in the air; set down again it goes back to 0. */
  spin: number;
}

export class ValleySolidsView {
  private readonly material = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    flatShading: true,
  });
  private blocks: Block[] = [];
  /** How far the child has turned the blocks (radians, clockwise seen from above). */
  private turnGoal = 0;
  private turnNow = 0;

  constructor(
    private readonly scene: Scene,
    private readonly reducedMotion: boolean,
  ) {}

  show(layout: FigureLayout): void {
    this.clear();
    for (const draw of layout.draws) {
      if (draw.kind !== 'block') continue;
      const [w, h, d] = draw.size;
      const mesh = new Mesh(colouredBox(w, h, d), this.material);
      mesh.position.set(draw.c[0], BOARD.top + h / 2, draw.c[1]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      paint(mesh.geometry as BoxGeometry, C.block);
      this.scene.add(mesh);
      this.blocks.push({ mesh, height: h, lifted: false, spin: 0 });
    }
  }

  /** How far the blocks stand turned now (a block in the air spins on from there). */
  get turned(): number {
    return this.turnNow;
  }

  /** Where that turn ends. */
  get goal(): number {
    return this.turnGoal;
  }

  /** Whole steps the child has turned the blocks by, and whether they have got there. */
  get steps(): number {
    return Math.round(this.turnGoal / TURN_STEP);
  }

  get settled(): boolean {
    return this.turnNow === this.turnGoal;
  }

  /** Turns every block one step (+1 clockwise seen from above, -1 the other way). */
  turn(direction: 1 | -1): void {
    this.turnGoal += direction * TURN_STEP;
  }

  /** Lift (or with `faces` false, set down) block `index`; `selected` blocks are gold. */
  update(state: { lifted: number | null; aid: boolean; selected: ReadonlySet<string> }): void {
    this.blocks.forEach((block, i) => {
      block.lifted = state.lifted === i || (state.aid && this.blocks.length === 1);
      const colors = state.selected.has(`o${i}`)
        ? C.gold
        : block.lifted || state.aid
          ? FACE_COLORS
          : C.block;
      paint(block.mesh.geometry as BoxGeometry, colors);
    });
  }

  get liftedCount(): number {
    return this.blocks.filter((b) => b.lifted).length;
  }

  frame(dt: number): void {
    const eased = (value: number, goal: number): number =>
      this.reducedMotion || Math.abs(goal - value) < 1e-3
        ? goal
        : value + (goal - value) * Math.min(1, dt * 5);
    this.turnNow = eased(this.turnNow, this.turnGoal);
    for (const block of this.blocks) {
      const rest = BOARD.top + block.height / 2;
      block.mesh.position.y = eased(block.mesh.position.y, rest + (block.lifted ? LIFT : 0));
      if (!block.lifted) block.spin = eased(block.spin, 0);
      else if (!this.reducedMotion) block.spin += dt * SPIN;
      // Half a turn or less either way, so it goes back the short way round.
      if (block.spin > FULL_TURN / 2) block.spin -= FULL_TURN;
      block.mesh.rotation.y = block.spin - this.turnNow;
    }
  }

  clear(): void {
    for (const block of this.blocks) {
      block.mesh.removeFromParent();
      block.mesh.geometry.dispose();
    }
    this.blocks = [];
    this.turnGoal = 0;
    this.turnNow = 0;
  }

  dispose(): void {
    this.clear();
    this.material.dispose();
  }
}
