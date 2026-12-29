// Signs over the world must not cover each other's words. A sign that would cover one placed
// before it steps up or down to the nearest place that is clear; with nothing in its way it
// stands in its own place. It never strays far from what it names: with no clear place near by
// it hides until there is one. No DOM here; the caller supplies the boxes from its caches.
import { type Box, intersects } from './world-label-box';

export interface SignBox {
  readonly id: string;
  readonly box: Box;
  /** The guide's sign is tapped to talk and steps aside from the HUD itself: others move. */
  readonly movable: boolean;
  /** How solid the sign is drawn: too faint to read, it neither moves nor is in the way. */
  readonly opacity: number;
}

export interface SignPlace {
  /** How far down it stands from its own place this frame (negative is up). */
  readonly dy: number;
  readonly hidden: boolean;
}

/** Air left between two signs once they have parted. */
const GAP = 4;
/** Farthest a sign stands from its own place: farther off it seems to name something else. */
const FARTHEST = 80;
/** Farthest a sign moves in one frame towards where it belongs. */
const STEP = 6;
/** A sign that has stepped aside goes back only when it is clear by this much sideways. */
const CLEAR_BY = 12;
/** The way it last stepped stays the better one unless the other is this much nearer. */
const KEEP_WAY = 16;
/** Fainter than this a far sign cannot be read: it neither moves nor is in another's way. */
const READABLE = 1 / 3;

const at = (box: Box, dy: number): Box => ({ ...box, y: box.y + dy });
const wider = (box: Box, by: number): Box => ({ ...box, x: box.x - by, w: box.w + 2 * by });

/**
 * Where each sign stands this frame, by sign id. Signs that cannot move are placed first, so
 * every other sign makes room for them; the rest keep the order given, each making room for
 * the ones before it. A sign with nothing in its way stands in its own place; a sign in the
 * way of an earlier one steps to the nearest clear place just above or below one sign, at
 * most FARTHEST from home, and hides when there is none. The keeper remembers where each
 * sign stood, so it walks there a step at a time and does not change its mind about the way
 * while the child walks. Signs nobody can read — wholly outside the window, or faded past
 * reading — are left out altogether: they neither move nor push.
 */
export function createSignKeeper(): (
  signs: readonly SignBox[],
  blockers: readonly Box[],
  viewport: { width: number; height: number },
) => ReadonlyMap<string, SignPlace> {
  let standing = new Map<string, SignPlace & { target: number }>();
  return (signs, blockers, viewport) => {
    const placed: Box[] = [];
    const next = new Map<string, SignPlace & { target: number }>();
    const inSight = { x: 0, y: 0, w: viewport.width, h: viewport.height };
    const ordered = signs
      .filter((sign) => sign.opacity >= READABLE && intersects(sign.box, inSight))
      .sort((a, b) => Number(a.movable) - Number(b.movable));
    for (const { id, box, movable } of ordered) {
      const before = standing.get(id);
      const aside = !!before && (before.hidden || before.target !== 0);
      const clear = (dy: number): boolean => {
        const there = at(box, dy);
        // Coming home needs a little air sideways, or a sign trembling at the touching
        // line would flip between home and aside frame after frame.
        const needs = dy === 0 && aside ? wider(there, CLEAR_BY) : there;
        if (placed.some((other) => intersects(needs, other))) return false;
        if (dy === 0) return true;
        return (
          there.y >= 0 &&
          there.y + there.h <= viewport.height &&
          !blockers.some((blocker) => intersects(there, blocker))
        );
      };
      const cost = (dy: number): number =>
        Math.abs(dy) - (before && Math.sign(before.target) === Math.sign(dy) ? KEEP_WAY : 0);
      const places = movable
        ? [0, ...placed.flatMap((o) => [o.y - GAP - box.h - box.y, o.y + o.h + GAP - box.y])]
            .filter((dy) => Math.abs(dy) <= FARTHEST && clear(dy))
            .sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : cost(a) - cost(b)))
        : [0];
      const target = places[0];
      if (target === undefined) {
        next.set(id, { dy: 0, hidden: true, target: 0 });
        continue;
      }
      placed.push(at(box, target));
      // A sign seen for the first time, or showing again after hiding, stands in its place
      // at once; after that it walks there.
      const from = before && !before.hidden ? before.dy : target;
      const dy = from + Math.max(-STEP, Math.min(STEP, target - from));
      next.set(id, { dy, hidden: false, target });
    }
    standing = next;
    return next;
  };
}
