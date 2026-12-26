// The fence picture must not lie about lengths: a bigger number is a longer drawn side,
// equal numbers are equal sides, and the labels stay clear of each other and of every side.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { measPerimeterPolygon } from '../../measurement/perimeter-generators';
import { type Pt, shapeOutline, sideLabelPoint } from './workshop-shape-svg';

type Box = { x0: number; y0: number; x1: number; y1: number };
const labelBox = ([x, y]: Pt): Box => ({ x0: x - 22, y0: y - 10, x1: x + 22, y1: y + 10 });

function segCrossesBox(a: Pt, b: Pt, box: Box): boolean {
  // Liang–Barsky: does the segment reach the box interior (shrunk a hair, touching is fine)?
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  let lo = 0;
  let hi = 1;
  for (const [p, q] of [
    [-dx, a[0] - (box.x0 + 0.5)],
    [dx, box.x1 - 0.5 - a[0]],
    [-dy, a[1] - (box.y0 + 0.5)],
    [dy, box.y1 - 0.5 - a[1]],
  ] as const) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) lo = Math.max(lo, t);
      else hi = Math.min(hi, t);
      if (lo > hi) return false;
    }
  }
  return true;
}

describe('fence sides fit their numbers', () => {
  it('draws every generated polygon in length order, convex, labels clear', () => {
    const faults: string[] = [];
    for (const tier of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 300; seed++) {
        const { scene } = measPerimeterPolygon(mulberry32(seed), tier);
        if (scene.kind !== 'side-polygon') continue;
        const outline = shapeOutline(scene);
        const c = outline.corners;
        const where = `tier ${tier} seed ${seed} sides ${scene.sides.join(',')}`;
        const drawn = c.map((p, i) => {
          const q = c[(i + 1) % c.length] as Pt;
          return Math.hypot(q[0] - p[0], q[1] - p[1]);
        });
        scene.sides.forEach((n, i) => {
          scene.sides.forEach((m, j) => {
            if (n > m && (drawn[i] as number) <= (drawn[j] as number))
              faults.push(`${where}: ${n} drawn no longer than ${m}`);
            if (n === m && Math.abs((drawn[i] as number) - (drawn[j] as number)) > 1)
              faults.push(`${where}: equal ${n} drawn unequal`);
          });
        });
        // Convex: every turn the same way.
        const signs = c.map((p, i) => {
          const q = c[(i + 1) % c.length] as Pt;
          const r = c[(i + 2) % c.length] as Pt;
          return Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]));
        });
        if (signs.some((s) => s === 0 || s !== signs[0])) faults.push(`${where}: not convex`);
        // A longest side lies flat along the bottom.
        const maxN = Math.max(...scene.sides);
        const bottom = Math.max(...c.map((p) => p[1]));
        const flat = scene.sides.some((n, i) => {
          const p = c[i] as Pt;
          const q = c[(i + 1) % c.length] as Pt;
          return n === maxN && Math.abs(p[1] - q[1]) < 0.01 && Math.abs(p[1] - bottom) < 0.01;
        });
        if (!flat) faults.push(`${where}: longest side not flat at the bottom`);
        const boxes = c.map((_, i) => labelBox(sideLabelPoint(outline, i)));
        boxes.forEach((box, i) => {
          if (box.x0 < 0 || box.x1 > outline.width || box.y0 < 0 || box.y1 > outline.height)
            faults.push(`${where}: label ${i} outside the frame`);
          boxes.forEach((other, j) => {
            if (
              j > i &&
              box.x0 < other.x1 &&
              other.x0 < box.x1 &&
              box.y0 < other.y1 &&
              other.y0 < box.y1
            )
              faults.push(`${where}: labels ${i} and ${j} overlap`);
          });
          c.forEach((p, j) => {
            if (segCrossesBox(p, c[(j + 1) % c.length] as Pt, box))
              faults.push(`${where}: label ${i} crosses side ${j}`);
          });
        });
      }
    }
    expect(faults.slice(0, 20)).toEqual([]);
  });
});
