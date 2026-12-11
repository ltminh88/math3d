// Pure box math for world labels: where a label sits on screen, whether it touches HUD
// chrome, and whether it stays hidden, with a margin so a label at a blocker's edge
// does not flicker as the camera moves. No DOM here; the caller supplies sizes.
import { describe, expect, it } from 'vitest';
import {
  ABOVE,
  BELOW,
  boxStill,
  decideHiddenByOverlap,
  HIDE_MARGIN,
  intersects,
  labelBox,
  overlaps,
  SETTLE_FRAMES,
  SHOW_MARGIN,
} from './world-label-box';

describe('labelBox', () => {
  it('centres the label above the point', () => {
    expect(labelBox({ x: 100, y: 200 }, { w: 60, h: 30 }, ABOVE)).toEqual({
      x: 70,
      y: 170,
      w: 60,
      h: 30,
    });
  });

  it('centres the label below the point', () => {
    expect(labelBox({ x: 100, y: 200 }, { w: 60, h: 30 }, BELOW)).toEqual({
      x: 70,
      y: 215,
      w: 60,
      h: 30,
    });
  });

  it('lifts the label by the lift margin', () => {
    const lifted = { dx: -0.5, dy: -1, liftPx: -56 };
    expect(labelBox({ x: 100, y: 200 }, { w: 60, h: 30 }, lifted)).toEqual({
      x: 70,
      y: 114,
      w: 60,
      h: 30,
    });
  });

  it('uses the given size, so a hidden label with a cached size still has a box', () => {
    // A label hidden from the first frame reports 0x0; the caller passes the cached
    // size instead, and the box must come from that size, not from visibility.
    expect(labelBox({ x: 100, y: 200 }, { w: 120, h: 45 }, ABOVE)).toEqual({
      x: 40,
      y: 155,
      w: 120,
      h: 45,
    });
  });
});

describe('intersects', () => {
  it('finds overlapping boxes', () => {
    expect(intersects({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
  });

  it('finds disjoint boxes', () => {
    expect(intersects({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 20, w: 10, h: 10 })).toBe(false);
  });

  it('touching edges do not count as an overlap', () => {
    expect(intersects({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false);
  });
});

describe('overlaps with a margin', () => {
  const blocker = { x: 100, y: 100, w: 50, h: 50 };

  it('is false when the label is clear', () => {
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, [blocker], 4)).toBe(false);
  });

  it('is true when the label touches the blocker', () => {
    expect(overlaps({ x: 90, y: 90, w: 20, h: 20 }, [blocker], 0)).toBe(true);
  });

  it('is true when the label sits within the margin of the blocker', () => {
    expect(overlaps({ x: 88, y: 100, w: 10, h: 10 }, [blocker], 4)).toBe(true);
  });

  it('is false when the label is farther than the margin', () => {
    expect(overlaps({ x: 80, y: 100, w: 10, h: 10 }, [blocker], 4)).toBe(false);
  });
});

describe('boxStill', () => {
  it('is still for identical boxes', () => {
    expect(boxStill({ x: 10, y: 20, w: 30, h: 40 }, { x: 10, y: 20, w: 30, h: 40 })).toBe(true);
  });

  it('is still when the box moves 1 px', () => {
    expect(boxStill({ x: 10, y: 20, w: 30, h: 40 }, { x: 11, y: 21, w: 30, h: 40 })).toBe(true);
  });

  it('is not still when the box moves 2 px', () => {
    expect(boxStill({ x: 10, y: 20, w: 30, h: 40 }, { x: 12, y: 20, w: 30, h: 40 })).toBe(false);
    expect(boxStill({ x: 10, y: 20, w: 30, h: 40 }, { x: 10, y: 22, w: 30, h: 40 })).toBe(false);
  });

  it('is not still when the size changes', () => {
    expect(boxStill({ x: 10, y: 20, w: 30, h: 40 }, { x: 10, y: 20, w: 31, h: 40 })).toBe(false);
  });
});

describe('decideHiddenByOverlap', () => {
  const blocker = { x: 100, y: 100, w: 50, h: 50 };
  const far = { x: 0, y: 0, w: 10, h: 10 };
  const touching = { x: 90, y: 90, w: 20, h: 20 };
  // Within the show margin (12 px) but clear of the blocker: 8 px clear.
  const near = { x: 80, y: 100, w: 12, h: 10 };
  // 1 px of real overlap with the blocker.
  const overlap1px = { x: 99, y: 100, w: 10, h: 10 };
  // 5 px clear: inside the dead band, so a hidden label stays hidden.
  const clear5px = { x: 85, y: 100, w: 10, h: 10 };
  // 13 px clear: outside the show margin, so a hidden label shows again.
  const clear13px = { x: 77, y: 100, w: 10, h: 10 };

  it('hides a visible label that really overlaps a blocker', () => {
    expect(decideHiddenByOverlap(touching, [blocker], false)).toBe(true);
  });

  it('hides a visible label on a 1 px overlap', () => {
    expect(decideHiddenByOverlap(overlap1px, [blocker], false)).toBe(true);
  });

  it('keeps a visible label that is clear', () => {
    expect(decideHiddenByOverlap(far, [blocker], false)).toBe(false);
  });

  it('keeps a visible label that is only within the show margin (dead band)', () => {
    // 8 px clear sits between the hide margin (0) and the show margin (12).
    expect(overlaps(near, [blocker], HIDE_MARGIN)).toBe(false);
    expect(overlaps(near, [blocker], SHOW_MARGIN)).toBe(true);
    expect(decideHiddenByOverlap(near, [blocker], false)).toBe(false);
  });

  it('keeps a hidden label hidden while it is only 5 px clear', () => {
    expect(decideHiddenByOverlap(clear5px, [blocker], true)).toBe(true);
  });

  it('shows a hidden label once it is 13 px clear', () => {
    expect(decideHiddenByOverlap(clear13px, [blocker], true)).toBe(false);
  });

  it('keeps a hidden label hidden until it is clear by the show margin', () => {
    expect(decideHiddenByOverlap(near, [blocker], true)).toBe(true);
  });

  it('shows a hidden label once it is clear by the show margin', () => {
    expect(decideHiddenByOverlap(far, [blocker], true)).toBe(false);
  });

  it('hides a hidden label that is still touching', () => {
    expect(decideHiddenByOverlap(touching, [blocker], true)).toBe(true);
  });

  it('keeps the VLM label visible 1.4 px clear of the lesson button', () => {
    // Measured on mobile-pixel at (-3, -1): the VLM label box is 128–214 x 367–411
    // and the lesson button is 14–127 x 349–393, so the label is 1.4 px clear and
    // fully readable — the old 4 px hide margin hid it and broke the touch test.
    const label = { x: 128.36, y: 366.85, w: 86, h: 44 };
    const lessonButton = { x: 14, y: 349, w: 113, h: 44 };
    expect(decideHiddenByOverlap(label, [lessonButton], false)).toBe(false);
  });

  it('shows a hidden label 8 px clear once its box has sat still for 30 frames', () => {
    // The dead band (0–12 px clear) must not hold a label hidden forever once the
    // camera has settled: after SETTLE_FRAMES still frames, a fully clear label
    // shows again. Measured case: the VLM label sweeping past the daily button.
    expect(decideHiddenByOverlap(near, [blocker], true, SETTLE_FRAMES)).toBe(false);
  });

  it('keeps a hidden label hidden 8 px clear while its box is still moving', () => {
    // While the camera moves, the 12 px show margin stands, so a label that only
    // just cleared the blocker does not flicker in and out.
    expect(decideHiddenByOverlap(near, [blocker], true, 0)).toBe(true);
    expect(decideHiddenByOverlap(near, [blocker], true, SETTLE_FRAMES - 1)).toBe(true);
  });

  it('keeps a hidden label hidden on a 1 px overlap even after 30 still frames', () => {
    // Settling never shows a label that still really overlaps a blocker.
    expect(decideHiddenByOverlap(overlap1px, [blocker], true, SETTLE_FRAMES)).toBe(true);
  });
});
