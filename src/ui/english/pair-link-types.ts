// Shared shapes for the pair link overlay: the matcher's hooks, the
// overlay handle, and the line/drag state it keeps.
export type PairSide = 'word' | 'picture';
export interface PairLinkHooks {
  /** False once the round is solved/revealed — no new drag starts. */
  isActive(): boolean;
  /** A drag just crossed the movement threshold (the matcher clears its selection). */
  onDragStart(word: string): void;
  /** A drag ended: the picture key under the pointer, or null (released outside). */
  onDrop(word: string, picture: string | null): void;
  /** A short slip released back on its own word cell — select it, as a tap would. */
  onSlippedTap?(word: string): void;
  /** A short slip released back on its own picture cell — select it, as a tap would. */
  onSlippedPictureTap?(picture: string): void;
}

export interface PairLinkLines {
  /** Draw the permanent line for a matched pair. */
  link(word: string, picture: string): void;
  /** Flash a red line for a wrong pair, then remove it. */
  flash(word: string, picture: string): void;
  /**
   * True when the last gesture on that column already acted as a tap or a
   * drop, so the matcher swallows the click that follows it. Each column
   * has its own flag: a real tap in the other column is never swallowed.
   */
  consumeSuppressClick(side?: PairSide): boolean;
  destroy(): void;
}

export type LineKind = 'link' | 'flash' | 'drag';

export interface DrawnLine {
  word: string;
  picture: string | null;
  kind: LineKind;
  endX: number | null;
  endY: number | null;
  el: SVGLineElement;
}

export interface DragState {
  word: string;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  /** Farthest the pointer has travelled from the press point, in px. */
  maxTravelPx: number;
  line: DrawnLine | null;
}
