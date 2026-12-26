// Where VLM's sign goes when cards and buttons cover part of it on a phone held sideways. The other
// signs on the map hide behind them; this one shows the way to VLM and is tapped to talk, so it
// steps aside whole. No DOM here; the caller supplies the boxes.
import { type Box, intersects, overlaps, SETTLE_FRAMES } from './world-label-box';

export interface Shift {
  dx: number;
  dy: number;
}

/** The sign stands in its own place. */
export const IN_PLACE: Shift = { dx: 0, dy: 0 };
/** Air kept between the sign and the card or button it stepped aside from. */
export const ASIDE_MARGIN = 8;
/** The sign goes this much farther to a place where it does not cover another sign. */
const OTHER_SIGN_COST = 300;
/** Closer than this to where it stood before, it is the same place: the map moved on a little. */
const SAME_PLACE = 40;
/** On screens taller than this the sign stands where it always has. */
const TALLEST_SCREEN = 520;
/** The "!" on the sign's upper edge (.milo-dot) reaches this far above it when it bobs. */
export const MARK_ABOVE = 19;

/** The sign's box with the "!" over it: a card that covers the mark hides why to go to VLM. */
export const withMark = (sign: Box): Box => ({
  ...sign,
  y: sign.y - MARK_ABOVE,
  h: sign.h + MARK_ABOVE,
});

const apart = (a: Box, b: Box): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/**
 * The nearest place inside the window that is clear of every blocker, if possible clear of the
 * other `signs` too: beside a box, above or below one, or past the corner of two of them. Of two
 * places about as near it keeps to the one beside `last`, where it stood before, or it would jump
 * to and fro on a walk. For the same reason a sign that only drifts by while the child is
 * `walking` does not chase it away.
 * Null when there is no such place: half a sign showing the way is better than none.
 */
export function placeAside(
  box: Box,
  blockers: readonly Box[],
  viewport: { width: number; height: number },
  signs: readonly Box[] = [],
  last: Box = box,
  walking = false,
): Shift | null {
  if (!blockers.some((b) => intersects(box, b))) return IN_PLACE;
  const inside = (at: number, room: number): number => Math.max(0, Math.min(at, room));
  const around = [...blockers, ...signs];
  const columns = around.flatMap((b) => [b.x + b.w + ASIDE_MARGIN, b.x - ASIDE_MARGIN - box.w]);
  const rows = around.flatMap((b) => [b.y + b.h + ASIDE_MARGIN, b.y - ASIDE_MARGIN - box.h]);
  const xs = new Set([box.x, ...columns].map((x) => inside(x, viewport.width - box.w)));
  const ys = new Set([box.y, ...rows].map((y) => inside(y, viewport.height - box.h)));
  let best: Shift | null = null;
  let least = Number.POSITIVE_INFINITY;
  for (const x of xs) {
    for (const y of ys) {
      const place = { ...box, x, y };
      const moved = apart(place, last);
      let cost = apart(place, box) + moved / 2;
      if (cost >= least || overlaps(place, blockers, 0)) continue;
      const stays = walking && moved < SAME_PLACE;
      if (!stays && overlaps(place, signs, 0)) cost += OTHER_SIGN_COST;
      if (cost < least) [best, least] = [{ dx: x - box.x, dy: y - box.y }, cost];
    }
  }
  return best;
}

/** Where the sign stood in the previous frame, stepped aside or not. */
let stoodAt: Box | undefined;

/**
 * How far the sign steps aside this frame. `stillFrames` tells for how long its own place has not
 * moved: once the child stands, the sign also makes room for the others.
 */
export function stepAside(
  box: Box,
  blockers: readonly Box[],
  viewport: { width: number; height: number },
  signs: readonly Box[],
  stillFrames: number,
): Shift {
  if (viewport.height > TALLEST_SCREEN) return IN_PLACE;
  const walking = stillFrames < SETTLE_FRAMES;
  const shift = placeAside(box, blockers, viewport, signs, stoodAt, walking) ?? IN_PLACE;
  stoodAt = { ...box, x: box.x + shift.dx, y: box.y + shift.dy };
  return shift;
}
