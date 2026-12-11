// Pure box math for world labels: where a label sits on screen, whether it touches HUD
// chrome, and whether it stays hidden. A visible label hides only when it really overlaps
// a blocker — a label 1 px clear of a button is fully readable, so hiding it would be
// wrong. A hidden label only shows again once it is SHOW_MARGIN clear, so the band
// between the two keeps the current state and the label does not flicker as the camera
// moves. No DOM here; the caller supplies sizes (a label hidden from the first frame
// reports 0x0, so the caller passes its cached size).

/** A label's anchor relative to its projected point: fractions of its own size, plus a lift. */
export interface LabelOffset {
  /** Horizontal anchor: -0.5 centres the label on the point. */
  dx: number;
  /** Vertical anchor: -1 puts the label above the point, 0 puts it below. */
  dy: number;
  /** Extra vertical pixels (negative lifts the label). */
  liftPx: number;
}

export const ABOVE: LabelOffset = { dx: -0.5, dy: -1, liftPx: 0 };
export const BELOW: LabelOffset = { dx: -0.5, dy: 0, liftPx: 15 };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Screen box of a label from its projected point, its size and its anchor. */
export function labelBox(
  point: { x: number; y: number },
  size: { w: number; h: number },
  offset: LabelOffset,
): Box {
  return {
    x: point.x + offset.dx * size.w,
    y: point.y + offset.dy * size.h + offset.liftPx,
    w: size.w,
    h: size.h,
  };
}

export function intersects(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Whether `box` grown by `margin` on every side touches any blocker. */
export function overlaps(box: Box, blockers: readonly Box[], margin: number): boolean {
  const grown: Box = {
    x: box.x - margin,
    y: box.y - margin,
    w: box.w + 2 * margin,
    h: box.h + 2 * margin,
  };
  return blockers.some((b) => intersects(grown, b));
}

/** Hide a visible label only when it really overlaps HUD chrome (no margin). */
export const HIDE_MARGIN = 0;
/** Show a hidden label again only once it is this far clear of HUD chrome. */
export const SHOW_MARGIN = 12;

/**
 * Whether the label stays hidden by HUD overlap, with hysteresis: a visible label
 * hides only on a real overlap, a hidden one only shows once SHOW_MARGIN clear, and
 * the band between the two keeps the current state.
 */
export function decideHiddenByOverlap(
  box: Box,
  blockers: readonly Box[],
  currentlyHidden: boolean,
): boolean {
  if (currentlyHidden) return overlaps(box, blockers, SHOW_MARGIN);
  return overlaps(box, blockers, HIDE_MARGIN);
}
