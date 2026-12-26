// Corners of a labelled triangle or quadrilateral whose drawn sides follow their numbers:
// a bigger number is a longer side, equal numbers are equal sides. True proportions while
// the longest side is at most 1.7× the shortest; past that the lengths are squeezed evenly
// into 1 → 1.7, so the order stays true and the shape never goes flat. The longest side
// lies flat along the bottom and the sides keep their order around the fence.
import type { Pt } from './workshop-shape-svg';

const FRAME_W = 300;
/** Room at each side for a side label, and the tallest the shape itself may stand. */
const SIDE_ROOM = 46;
const MAX_H = { 3: 120, 4: 122 } as const;
const TOP = { 3: 10, 4: 27 } as const;

/** Lengths to draw for the given numbers (all equal when a side is not a usable number). */
function drawnLengths(sides: readonly number[]): number[] {
  const usable = sides.every((s) => typeof s === 'number' && Number.isFinite(s) && s > 0);
  if (!usable) return sides.map(() => 1);
  const lo = Math.min(...sides);
  const hi = Math.max(...sides);
  if (hi <= 1.7 * lo) return sides.map((s) => s / lo);
  return sides.map((s) => 1 + (0.7 * (s - lo)) / (hi - lo));
}

/** The corner at distance `fromA` from A and `fromB` from B, on the given side of AB. */
function cornerAt(a: Pt, b: Pt, fromA: number, fromB: number, side: 1 | -1): Pt {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1;
  const along = (fromA * fromA - fromB * fromB + d * d) / (2 * d);
  const up = Math.sqrt(Math.max(0, fromA * fromA - along * along));
  return [
    a[0] + (dx / d) * along - side * (dy / d) * up,
    a[1] + (dy / d) * along + side * (dx / d) * up,
  ];
}

function rawCorners(len: readonly number[]): Pt[] {
  if (len.length === 3) {
    const [a, b, c] = len as [number, number, number];
    const p0: Pt = [0, 0];
    const p1: Pt = [a, 0];
    return [p0, p1, cornerAt(p0, p1, c, b, -1)];
  }
  const [a, b, c, d] = len as [number, number, number, number];
  // Cyclic quadrilateral (always convex): diagonal p from the start of side a to the end
  // of side b, then one triangle each side of it.
  const p = Math.sqrt(((a * c + b * d) * (a * d + b * c)) / (a * b + c * d));
  const p0: Pt = [0, 0];
  const p2: Pt = [p, 0];
  return [p0, cornerAt(p0, p2, a, b, -1), p2, cornerAt(p0, p2, d, c, 1)];
}

/** Turn the shape so its longest side lies flat along the bottom, the rest above it. */
function longestAtBottom(corners: Pt[], len: readonly number[]): Pt[] {
  const m = len.indexOf(Math.max(...len));
  const a = corners[m] as Pt;
  const b = corners[(m + 1) % corners.length] as Pt;
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const turned = corners.map(([x, y]): Pt => [x * cos - y * sin, x * sin + y * cos]);
  const bottom = (turned[m] as Pt)[1];
  const cy = turned.reduce((s, p) => s + p[1], 0) / turned.length;
  return cy > bottom ? turned.map(([x, y]): Pt => [x, 2 * bottom - y]) : turned;
}

/** Corners fitted into the board frame: as large as the frame allows, labels included. */
export function polygonCorners(sides: readonly number[]): Pt[] {
  const len = drawnLengths(sides);
  const raw = longestAtBottom(rawCorners(len), len);
  const xs = raw.map((p) => p[0]);
  const ys = raw.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs) || 1;
  const h = Math.max(...ys) - Math.min(...ys) || 1;
  const n = sides.length === 3 ? 3 : 4;
  const scale = Math.min((FRAME_W - 2 * SIDE_ROOM) / w, MAX_H[n] / h);
  const x0 = (FRAME_W - w * scale) / 2 - Math.min(...xs) * scale;
  const y0 = TOP[n] - Math.min(...ys) * scale;
  return raw.map(([x, y]): Pt => [x * scale + x0, y * scale + y0]);
}
