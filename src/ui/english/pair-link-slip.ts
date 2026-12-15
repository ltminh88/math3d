// A child's finger often slips a little on the glass, and the browser only
// counts a very short travel (about 15px) as a tap that earns a click. A
// slip no farther than this, released back on its own word cell, is the tap
// the child meant — select the cell instead of swallowing the gesture.
export const SLIPPED_TAP_MAX_PX = 32;

interface CellRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** True when a drag travelled little and ended back on its own word cell. */
export function isSlippedTap(
  travelPx: number,
  point: { x: number; y: number },
  ownCell: CellRect | undefined,
): boolean {
  if (travelPx > SLIPPED_TAP_MAX_PX || !ownCell) return false;
  return (
    point.x >= ownCell.left &&
    point.x <= ownCell.right &&
    point.y >= ownCell.top &&
    point.y <= ownCell.bottom
  );
}
