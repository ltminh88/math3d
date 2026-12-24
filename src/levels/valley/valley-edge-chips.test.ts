// The three lengths of a stone block stand beside their edges. At a fixed distance on the board
// they covered a small block and each other, so nobody could read which edge was how long.
import { describe, expect, it } from 'vitest';
import { type EdgeChip, edgeChipCentres } from './valley-edge-chips';

const SIZE = { width: 46, height: 22 };
const chip = (x: number, y: number, out: readonly [number, number]): EdgeChip => ({
  x,
  y,
  outX: x + out[0],
  outY: y + out[1],
  ...SIZE,
});

/** How far two boxes of `SIZE` reach into each other (0: they do not). */
function overlap(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const across = SIZE.width - Math.abs(a.x - b.x);
  const down = SIZE.height - Math.abs(a.y - b.y);
  return Math.max(0, Math.min(across, down));
}

describe('a length beside its edge', () => {
  it('stands wholly outside the block, whichever way is out', () => {
    for (let turn = 0; turn < 16; turn++) {
      const angle = (turn * Math.PI) / 8;
      const out = [Math.cos(angle), Math.sin(angle)] as const;
      const [at] = edgeChipCentres([chip(100, 80, out)]);
      if (!at) throw new Error('no place for the length');
      // No corner of the length reaches back over the line of the edge.
      for (const [sx, sy] of [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ] as const) {
        const corner = [at.x + (sx * SIZE.width) / 2 - 100, at.y + (sy * SIZE.height) / 2 - 80];
        const past = (corner[0] as number) * out[0] + (corner[1] as number) * out[1];
        expect(past, `turn ${turn}`).toBeGreaterThan(0);
      }
    }
  });

  it('leaves its neighbours free, however small the block is', () => {
    for (const half of [0, 1, 4, 12, 40]) {
      const placed = edgeChipCentres([
        chip(100 - half, 80, [-1, 0]),
        chip(100 + half, 80, [1, 0]),
        chip(100, 80 + half / 2, [0, 1]),
      ]);
      for (const [i, a] of placed.entries())
        for (const b of placed.slice(i + 1)) expect(overlap(a, b), `half ${half}`).toBe(0);
    }
  });

  it('stays close to its edge when nothing is in the way', () => {
    const [left] = edgeChipCentres([chip(100, 80, [-5, 0])]);
    expect(left?.y).toBe(80);
    expect(100 - ((left?.x ?? 0) + SIZE.width / 2)).toBeLessThanOrEqual(4);
  });

  it('has a place even when the way out points straight at the child', () => {
    const [at] = edgeChipCentres([chip(100, 80, [0, 0])]);
    expect(Number.isFinite(at?.x) && Number.isFinite(at?.y)).toBe(true);
  });
});
