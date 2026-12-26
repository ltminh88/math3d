// The VLM sign steps aside whole when HUD chrome covers part of it, and
// stays where it is when there is nowhere clear to step to.
import { describe, expect, it } from 'vitest';
import { type Box, NUDGE_MARGIN, nudgeClear } from './world-label-box';

const VIEWPORT = { width: 740, height: 360 };
const sign: Box = { x: 100, y: 100, w: 160, h: 52 };
const questCard: Box = { x: 16, y: 80, w: 220, h: 90 };

describe('nudgeClear', () => {
  it('leaves a clear sign where it is', () => {
    expect(nudgeClear(sign, [{ x: 400, y: 300, w: 100, h: 44 }], VIEWPORT)).toEqual({
      dx: 0,
      dy: 0,
    });
  });

  it('steps past the covering card by the smallest shift', () => {
    const shift = nudgeClear(sign, [questCard], VIEWPORT);
    expect(shift).not.toBeNull();
    const moved = { ...sign, x: sign.x + (shift?.dx ?? 0), y: sign.y + (shift?.dy ?? 0) };
    const clear =
      moved.x >= questCard.x + questCard.w + NUDGE_MARGIN ||
      moved.y >= questCard.y + questCard.h + NUDGE_MARGIN ||
      moved.x + moved.w <= questCard.x - NUDGE_MARGIN ||
      moved.y + moved.h <= questCard.y - NUDGE_MARGIN;
    expect(clear).toBe(true);
  });

  it('does not step into another blocker', () => {
    const below: Box = { x: 16, y: 178, w: 220, h: 44 };
    const shift = nudgeClear(sign, [questCard, below], VIEWPORT);
    expect(shift).not.toBeNull();
    const moved = { ...sign, x: sign.x + (shift?.dx ?? 0), y: sign.y + (shift?.dy ?? 0) };
    for (const blocker of [questCard, below]) {
      const overlaps =
        moved.x < blocker.x + blocker.w &&
        blocker.x < moved.x + moved.w &&
        moved.y < blocker.y + blocker.h &&
        blocker.y < moved.y + moved.h;
      expect(overlaps).toBe(false);
    }
  });

  it('gives up when every step leaves the viewport or hits chrome', () => {
    const walls: Box[] = [
      { x: 0, y: 0, w: 740, h: 200 },
      { x: 0, y: 200, w: 740, h: 160 },
    ];
    expect(nudgeClear(sign, walls, VIEWPORT)).toBeNull();
  });
});
