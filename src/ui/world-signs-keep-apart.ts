// Signs over the world must not cover each other's words. Two gates can stand so their signs
// overlap on screen wherever the child stands in the village, and a region sign can land on a
// gate sign. The later sign of a pair steps up or down, whichever way is nearer and clear of
// the HUD, far enough that the two boxes part. It starts stepping before the boxes touch, in
// proportion to how near they are sideways, and it never moves more than a step in one frame,
// so walking past does not make a sign jump to and fro. No DOM here; the caller supplies the
// boxes from its caches, and the frame loop reads no layout.
import { type Box, intersects } from './world-label-box';

export interface SignBox {
  readonly id: string;
  readonly box: Box;
  /** The guide's sign is tapped to talk and steps aside from the HUD itself: others move. */
  readonly movable: boolean;
}

/** Air left between two signs once they have parted. */
const GAP = 4;
/** Sideways nearness at which a sign begins to step aside, so it has parted before touching. */
const RAMP = 28;
/** Farthest a sign moves in one frame towards where it belongs. */
const STEP = 6;
/** A sign keeps the way it last stepped unless the other way is this much nearer. */
const KEEP_WAY = 16;

interface Standing {
  dy: number;
  way: -1 | 1;
}

/**
 * How far down each sign stands this frame (negative is up), by sign id. Signs that cannot
 * move are placed first, so every other sign makes room for them; the rest keep the order
 * given, each making room for the ones before it. The keeper remembers where each sign stood,
 * so its step is gradual and it does not change its mind about the way while the child walks.
 */
export function createSignKeeper(): (
  signs: readonly SignBox[],
  blockers: readonly Box[],
  viewport: { width: number; height: number },
) => ReadonlyMap<string, number> {
  const standing = new Map<string, Standing>();
  return (signs, blockers, viewport) => {
    const placed: Box[] = [];
    const shifts = new Map<string, number>();
    const ordered = [...signs].sort((a, b) => Number(a.movable) - Number(b.movable));
    for (const sign of ordered) {
      if (!sign.movable) {
        placed.push(sign.box);
        continue;
      }
      // One candidate each way: up past every sign already placed, or down past them all.
      // The nearer way wins, so a sign mostly below another steps down, not over it.
      const candidates = ([-1, 1] as const).map((way) => {
        let dy = 0;
        for (const other of placed) {
          const sideways =
            Math.min(sign.box.x + sign.box.w, other.x + other.w) - Math.max(sign.box.x, other.x);
          if (sideways <= -RAMP) continue;
          const near = sideways >= 0 ? 1 : 1 + sideways / RAMP;
          if (way < 0) dy = Math.min(dy, (other.y - GAP - (sign.box.y + sign.box.h)) * near);
          else dy = Math.max(dy, (other.y + other.h + GAP - sign.box.y) * near);
        }
        const at = { ...sign.box, y: sign.box.y + dy };
        let cost = Math.abs(dy);
        // Words still under another sign cost more than stepping clear, counted by the
        // height covered and even before the boxes touch sideways, so the step begins early.
        for (const other of placed) {
          const sideways = Math.min(at.x + at.w, other.x + other.w) - Math.max(at.x, other.x);
          if (sideways > -RAMP)
            cost +=
              Math.max(0, Math.min(at.y + at.h, other.y + other.h) - Math.max(at.y, other.y)) * 4;
        }
        for (const blocker of blockers) if (intersects(at, blocker)) cost += 1000;
        cost += Math.max(0, -at.y) * 2 + Math.max(0, at.y + at.h - viewport.height) * 2;
        if (standing.get(sign.id)?.way === way && dy !== 0) cost -= KEEP_WAY;
        return { way, dy, cost };
      });
      const [up, down] = candidates as [(typeof candidates)[0], (typeof candidates)[0]];
      const target = up.cost <= down.cost ? up : down;
      const before = standing.get(sign.id);
      // A sign seen for the first time stands parted at once; after that it walks there.
      let dy =
        before === undefined
          ? target.dy
          : before.dy + Math.max(-STEP, Math.min(STEP, target.dy - before.dy));
      // Walking there must not pass under the HUD or off the window: if the step would,
      // the sign stands where it belongs at once.
      const walking = { ...sign.box, y: sign.box.y + dy };
      if (
        blockers.some((blocker) => intersects(walking, blocker)) ||
        walking.y < 0 ||
        walking.y + walking.h > viewport.height
      )
        dy = target.dy;
      standing.set(sign.id, {
        dy,
        way: target.dy === 0 ? (before?.way ?? target.way) : target.way,
      });
      if (dy !== 0) shifts.set(sign.id, dy);
      placed.push({ ...sign.box, y: sign.box.y + target.dy });
    }
    return shifts;
  };
}
