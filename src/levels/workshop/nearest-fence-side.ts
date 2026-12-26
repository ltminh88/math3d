// Which side of the fence a finger means. The invisible bands round the sides are a finger wide, so
// in a flat triangle the band of the long side also lies over the middle of a short one, and the
// side drawn last took the tap. The line nearest to the finger is the one the child means.
import type { Pt } from './workshop-shape-svg';

export interface FenceLine {
  readonly side: number;
  readonly from: Pt;
  readonly to: Pt;
}

/** At a corner two lines are equally near, give or take the rounding of the page. */
const SAME = 0.5;

function distance([x, y]: Pt, { from, to }: FenceLine): number {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const along = ((x - from[0]) * dx + (y - from[1]) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(x - from[0] - t * dx, y - from[1] - t * dy);
}

/** The side whose line is nearest to `point`; `asked` (the band that took the tap) wins a tie. */
export function nearestFenceSide(point: Pt, lines: readonly FenceLine[], asked: number): number {
  const own = lines.find(({ side }) => side === asked);
  let best = { side: asked, far: own ? distance(point, own) - SAME : Number.POSITIVE_INFINITY };
  for (const line of lines) {
    const far = distance(point, line);
    if (far < best.far) best = { side: line.side, far };
  }
  return best.side;
}
