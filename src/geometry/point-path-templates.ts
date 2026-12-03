// Polyline templates (Math plan Phase 10): own integer coordinates, never traced from a book.
// A polyline is drawn to scale: every side is an axis step or a 3-4-5 diagonal, so the grid
// length of a side IS its labelled length. Corners are real corners (never straight, never a
// thin spike) and sides that do not meet keep a gap, so letters and lengths have room.
import { pick, type Rng } from '../learning/seeded-rng';

export type Vec = readonly [number, number];

const AXIS: readonly Vec[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
const DIAG: readonly Vec[] = [
  [3, 4],
  [4, 3],
  [-3, 4],
  [-4, 3],
  [3, -4],
  [4, -3],
  [-3, -4],
  [-4, -3],
];

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];
const crossV = (a: Vec, b: Vec) => a[0] * b[1] - a[1] * b[0];

/** Exact integer cross product of AB × AC: 0 ⟺ A, B, C lie on one line. */
export const cross3 = (a: Vec, b: Vec, c: Vec): number => crossV(sub(b, a), sub(c, a));

/** Every grid step of exactly `len` units: axis steps, plus 3-4-5 diagonals for multiples of 5. */
export function stepsOfLength(len: number): Vec[] {
  const out: Vec[] = AXIS.map(([x, y]) => [x * len, y * len] as const);
  if (len % 5 === 0) out.push(...DIAG.map(([x, y]) => [(x * len) / 5, (y * len) / 5] as const));
  return out;
}

function distPointSeg(p: Vec, a: Vec, b: Vec): number {
  const ab = sub(b, a);
  const t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab)));
  return Math.hypot(p[0] - a[0] - t * ab[0], p[1] - a[1] - t * ab[1]);
}

function segmentsCross(a: Vec, b: Vec, c: Vec, d: Vec): boolean {
  const s = (v: number) => Math.sign(v);
  return s(cross3(a, b, c)) * s(cross3(a, b, d)) < 0 && s(cross3(c, d, a)) * s(cross3(c, d, b)) < 0;
}

/** Distance between two sides (0 when they cross). */
export function segmentGap(a: Vec, b: Vec, c: Vec, d: Vec): number {
  if (segmentsCross(a, b, c, d)) return 0;
  return Math.min(
    distPointSeg(a, c, d),
    distPointSeg(b, c, d),
    distPointSeg(c, a, b),
    distPointSeg(d, a, b),
  );
}

/** Real corners (interior angle 50°–180° exclusive) and `gap` between sides that do not meet. */
export function isCleanPath(vs: readonly Vec[], gap: number): boolean {
  for (let i = 1; i + 1 < vs.length; i++) {
    const u = sub(vs[i] as Vec, vs[i - 1] as Vec);
    const w = sub(vs[i + 1] as Vec, vs[i] as Vec);
    if (crossV(u, w) === 0) return false;
    const d = dot(u, w);
    if (d < 0 && d * d > 0.4225 * dot(u, u) * dot(w, w)) return false;
  }
  for (let i = 0; i + 1 < vs.length; i++)
    for (let j = i + 2; j + 1 < vs.length; j++)
      if (segmentGap(vs[i] as Vec, vs[i + 1] as Vec, vs[j] as Vec, vs[j + 1] as Vec) < gap)
        return false;
  return true;
}

/** Shift so the smallest x and y are 0. */
export function normalize(vs: readonly Vec[]): Vec[] {
  const minX = Math.min(...vs.map((v) => v[0]));
  const minY = Math.min(...vs.map((v) => v[1]));
  return vs.map(([x, y]) => [x - minX, y - minY] as const);
}

/** One clean polyline with these side lengths (to scale, from (0, 0)), or null after 40 tries. */
export function drawPolyline(rng: Rng, lengths: readonly number[]): Vec[] | null {
  const gap = 0.5 * Math.min(...lengths);
  for (let attempt = 0; attempt < 40; attempt++) {
    const vs: Vec[] = [[0, 0]];
    for (const len of lengths) {
      const last = vs[vs.length - 1] as Vec;
      const [dx, dy] = pick(rng, stepsOfLength(len));
      vs.push([last[0] + dx, last[1] + dy]);
    }
    if (isCleanPath(vs, gap)) return normalize(vs);
  }
  return null;
}

/** Side length of a drawn side (exact for axis and 3-4-5 steps). */
export const sideLength = (a: Vec, b: Vec): number =>
  Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
