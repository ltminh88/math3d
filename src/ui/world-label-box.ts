// Pure box math for world labels: where a label sits on screen, whether it touches HUD
// chrome, and whether it stays hidden. A visible label hides only when it really overlaps
// a blocker — a label 1 px clear of a button is fully readable, so hiding it would be
// wrong. A hidden label only shows again once it is SHOW_MARGIN clear, so the band
// between the two keeps the current state and the label does not flicker as the camera
// moves — except once its box has sat still for SETTLE_FRAMES frames, when a label
// SETTLE_MARGIN clear shows again instead of staying stuck in the band. No DOM here; the caller
// supplies sizes (a label hidden from the first frame reports 0x0, so the caller passes
// its cached size).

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
 * Clearance a settled hidden label needs before it shows again. The settled
 * branch must ask for more than the 1 px jitter `boxStill` allows, or a label
 * sitting on the edge would show at 0.5 px clear and hide again on the next
 * frame's 0.5 px overlap — flickering every frame while its counter stays
 * above SETTLE_FRAMES. 3 px is larger than the allowed jitter and smaller
 * than the 12 px show margin, so a settled label shows once it is really clear.
 */
export const SETTLE_MARGIN = 3;
/**
 * Frames a hidden label's box must stay still before it shows again from the dead
 * band (0–SHOW_MARGIN clear). While the camera moves, the box shifts every frame,
 * so the 12 px show margin stands and the label does not flicker; once the camera
 * has settled and the box sits still, a label clear by SETTLE_MARGIN must not stay hidden.
 */
export const SETTLE_FRAMES = 30;

/** Whether the box has not moved more than 1 px since the previous frame. */
export function boxStill(prev: Box, next: Box): boolean {
  return (
    Math.abs(next.x - prev.x) <= 1 &&
    Math.abs(next.y - prev.y) <= 1 &&
    next.w === prev.w &&
    next.h === prev.h
  );
}

/**
 * Whether the label stays hidden by HUD overlap, with hysteresis: a visible label
 * hides only on a real overlap, a hidden one only shows once SHOW_MARGIN clear —
 * or, once its box has sat still for SETTLE_FRAMES frames, as soon as it is
 * SETTLE_MARGIN clear. The band between the two keeps the current state while
 * the camera moves, and the settle margin keeps a label on the edge from
 * flickering as its box jitters ±1 px.
 */
export function decideHiddenByOverlap(
  box: Box,
  blockers: readonly Box[],
  currentlyHidden: boolean,
  stillFrames = 0,
): boolean {
  if (!currentlyHidden) return overlaps(box, blockers, HIDE_MARGIN);
  if (!overlaps(box, blockers, SHOW_MARGIN)) return false;
  if (stillFrames >= SETTLE_FRAMES && !overlaps(box, blockers, SETTLE_MARGIN)) return false;
  return true;
}

/** Per-label overlap state carried across frames: whether it was hidden by HUD
 * overlap, its last box, and how many frames that box has sat still. */
export interface LabelOverlapState {
  hidden: boolean;
  lastBox?: Box;
  stillFrames: number;
}

/**
 * Next overlap state for one frame, from the previous state and the label's
 * current box: counts how long the box has sat still, decides whether HUD
 * overlap hides the label, and returns the state to store. Pure — the caller
 * keeps the map. An exempt label never hides for HUD overlap, but its box and
 * still count are still tracked so the stored state does not lie.
 */
export function nextOverlapState(
  prev: LabelOverlapState | undefined,
  box: Box,
  blockers: readonly Box[],
  exemptFromBlockers = false,
): LabelOverlapState {
  const stillFrames =
    prev?.lastBox !== undefined && boxStill(prev.lastBox, box) ? prev.stillFrames + 1 : 0;
  const hidden = exemptFromBlockers
    ? false
    : decideHiddenByOverlap(box, blockers, prev?.hidden ?? false, stillFrames);
  return { hidden, lastBox: box, stillFrames };
}

/** Air kept between a nudged label and the chrome it stepped aside from. */
export const NUDGE_MARGIN = 8;

/**
 * Where an exempt label (the VLM sign, which must not simply vanish) steps to
 * when HUD chrome covers part of it: the smallest shift — right, left, up or
 * down past the covering chrome — that leaves the whole label clear of every
 * blocker and inside the viewport. Null when no such step exists: the label
 * then stays where it is, half of it showing the way being better than none.
 */
export function nudgeClear(
  box: Box,
  blockers: readonly Box[],
  viewport: { width: number; height: number },
): { dx: number; dy: number } | null {
  const covering = blockers.filter((b) => intersects(box, b));
  if (covering.length === 0) return { dx: 0, dy: 0 };
  const shifts: { dx: number; dy: number }[] = [];
  for (const b of covering) {
    shifts.push({ dx: b.x + b.w + NUDGE_MARGIN - box.x, dy: 0 });
    shifts.push({ dx: b.x - NUDGE_MARGIN - (box.x + box.w), dy: 0 });
    shifts.push({ dx: 0, dy: b.y + b.h + NUDGE_MARGIN - box.y });
    shifts.push({ dx: 0, dy: b.y - NUDGE_MARGIN - (box.y + box.h) });
  }
  shifts.sort((a, b) => Math.abs(a.dx) + Math.abs(a.dy) - (Math.abs(b.dx) + Math.abs(b.dy)));
  for (const shift of shifts) {
    const moved: Box = { ...box, x: box.x + shift.dx, y: box.y + shift.dy };
    if (moved.x < 0 || moved.y < 0) continue;
    if (moved.x + moved.w > viewport.width || moved.y + moved.h > viewport.height) continue;
    if (!overlaps(moved, blockers, 0)) return shift;
  }
  return null;
}
