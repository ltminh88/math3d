// Collinear point sets (Math plan Phase 10): points on an integer grid where exactly `lines`
// triples lie on one line (exact integer cross product = 0) and every other triple is
// visibly bent — its smallest height is at least one grid unit, so it never looks straight
// on a small screen. Points keep 2 units apart so letters have room. Own coordinates only.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import { GRID_MAX } from './geometry-ranges';
import { cross3, type Vec } from './point-path-templates';

export type Triple = readonly [number, number, number];

const DIRS: readonly Vec[] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
  [2, 1],
  [1, 2],
  [2, -1],
  [1, -2],
];

const d2 = (a: Vec, b: Vec) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** Every triple of point indexes (i < j < k). */
export function allTriples(n: number): Triple[] {
  const out: Triple[] = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) out.push([i, j, k]);
  return out;
}

export const isCollinear = (pts: readonly Vec[], [i, j, k]: Triple): boolean =>
  cross3(pts[i] as Vec, pts[j] as Vec, pts[k] as Vec) === 0;

/** Smallest height of the triangle (0 when collinear). */
export function minHeight(pts: readonly Vec[], [i, j, k]: Triple): number {
  const [a, b, c] = [pts[i] as Vec, pts[j] as Vec, pts[k] as Vec];
  const area2 = Math.abs(cross3(a, b, c));
  return area2 / Math.sqrt(Math.max(d2(a, b), d2(b, c), d2(a, c)));
}

/** A clean set: points ≥ 2 apart, collinear triples as listed, every other triple ≥ 1 unit bent. */
export function isCleanSet(pts: readonly Vec[], lines: number): boolean {
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) if (d2(pts[i] as Vec, pts[j] as Vec) < 4) return false;
  let straight = 0;
  for (const t of allTriples(pts.length)) {
    if (isCollinear(pts, t)) straight++;
    else if (minHeight(pts, t) < 1) return false;
  }
  return straight === lines;
}

const inGrid = ([x, y]: Vec) => x >= 0 && y >= 0 && x <= GRID_MAX.w && y <= GRID_MAX.h;
const randomPoint = (rng: Rng): Vec => [randInt(rng, 0, GRID_MAX.w), randInt(rng, 0, GRID_MAX.h)];

/** Three points in a line through `anchor` (steps of 1–3 along one direction), all inside the grid. */
function lineThrough(rng: Rng, anchor: Vec): Vec[] {
  const lines: Vec[][] = [];
  for (const [dx, dy] of DIRS)
    for (let a = 1; a <= 3; a++)
      for (let b = 1; b <= 3; b++)
        for (const at of [0, a, a + b]) {
          const line = [0, a, a + b].map(
            (t) => [anchor[0] + (t - at) * dx, anchor[1] + (t - at) * dy] as const,
          );
          if (line.every(inGrid)) lines.push(line);
        }
  return pick(rng, lines);
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Three lines from one triangle: its corners plus one grid point inside each side (6 points). */
function triangleWithSidePoints(rng: Rng): Vec[] {
  const corners = [randomPoint(rng), randomPoint(rng), randomPoint(rng)];
  const inside = corners.map((u, i) => {
    const v = corners[(i + 1) % 3] as Vec;
    const g = gcd(v[0] - u[0], v[1] - u[1]);
    if (g < 2) return null;
    const m = randInt(rng, 1, g - 1);
    return [u[0] + (m * (v[0] - u[0])) / g, u[1] + (m * (v[1] - u[1])) / g] as const;
  });
  return inside.every((p) => p !== null) ? [...corners, ...(inside as Vec[])] : [];
}

/** `total` points (grid units) with exactly `lines` collinear triples; deterministic per rng. */
export function drawCollinearSet(
  rng: Rng,
  lines: number,
  total: number,
  accept: (pts: readonly Vec[]) => boolean = () => true,
): Vec[] {
  for (;;) {
    const pts: Vec[] = [];
    const add = (p: Vec) => {
      if (!pts.some((q) => q[0] === p[0] && q[1] === p[1])) pts.push(p);
    };
    if (lines === 3) for (const p of triangleWithSidePoints(rng)) add(p);
    else
      for (let l = 0; l < lines; l++) {
        const anchor = l > 0 && rng() < 0.8 ? pick(rng, pts) : randomPoint(rng);
        for (const p of lineThrough(rng, anchor)) add(p);
      }
    if (!pts.every(inGrid) || pts.length > total || !isCleanSet(pts, lines)) continue;
    // Extra points one at a time, each keeping the set clean (far fewer restarts).
    for (let tries = 0; pts.length < total && tries < 40; tries++) {
      const p = randomPoint(rng);
      if (isCleanSet([...pts, p], lines)) pts.push(p);
    }
    if (pts.length === total && accept(pts)) return pts;
  }
}
