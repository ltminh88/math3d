// Shared shapes for the pair link overlay: the matcher's hooks, the
// overlay handle, and the line/drag state it keeps.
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
  /** True when the last pointerup on a word was a drag — the matcher swallows that click. */
  consumeSuppressClick(): boolean;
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
