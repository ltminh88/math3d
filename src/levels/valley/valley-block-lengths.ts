// The lengths written beside the edges of the stone blocks. Unlike the other chips their place
// depends on how the blocks are turned (which side is in front) and on their own size on screen.
import {
  type BlockBox,
  type BlockEdge,
  blockCorners,
  edgeChipCentres,
  edgeInView,
  type Point,
  type Point3,
  quarterOf,
  turnedAbout,
} from './valley-edge-chips';

interface Length {
  readonly el: HTMLElement;
  readonly edge: BlockEdge;
  /** Its size on the screen (px). */
  width: number;
  height: number;
}

/** A point of the board on the screen (px); `y` counts from the top of the board. */
export type OnScreen = (x: number, y: number, z: number) => Point;

/** Centres `el` on a point of the screen. */
export function centreOn(el: HTMLElement, { x, y }: Point): void {
  el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}

export class BlockLengths {
  private readonly blocks = new Map<BlockBox, Length[]>();

  clear(): void {
    this.blocks.clear();
  }

  add(el: HTMLElement, edge: BlockEdge): void {
    const lengths = this.blocks.get(edge.of) ?? [];
    lengths.push({ el, edge, width: 0, height: 0 });
    this.blocks.set(edge.of, lengths);
  }

  /** Reads how large the lengths are (after the round or the canvas has changed). */
  measure(): void {
    for (const length of [...this.blocks.values()].flat())
      [length.width, length.height] = [length.el.offsetWidth, length.el.offsetHeight];
  }

  /** Puts every length beside its edge, on blocks turned by `turn` where they stand (radians,
   *  clockwise seen from above). */
  place(turn: number, onScreen: OnScreen): void {
    const quarter = quarterOf(turn);
    for (const [block, lengths] of this.blocks) {
      const turned = (point: Point3) => onScreen(...turnedAbout(block.c, turn, point));
      const centres = edgeChipCentres(
        lengths.map(({ edge, width, height }) => {
          const { at, out } = edgeInView(edge, quarter);
          const from = turned(at);
          const far = out
            ? turned([at[0] + out[0], at[1] + out[1], at[2] + out[2]])
            : { x: from.x - 1, y: from.y };
          return { ...from, outX: far.x, outY: far.y, width, height };
        }),
        blockCorners(block).map(turned),
      );
      for (const [i, { x, y }] of centres.entries()) {
        const { el, width } = lengths[i] as Length;
        // Beside a block at the left edge of a narrow screen a length would hang over the edge.
        centreOn(el, { x: Math.max(x, width / 2 + 2), y });
      }
    }
  }
}
