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
  type LabelOverlapState,
  labelBox,
  nextOverlapState,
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

  it('keeps a hidden label hidden 2 px clear even after 30 still frames', () => {
    // 2 px clear is inside the settle margin: showing it would risk flicker if
    // the box jitters ±1 px, so it stays hidden until it clears the margin.
    const clear2px = { x: 88, y: 100, w: 10, h: 10 };
    expect(decideHiddenByOverlap(clear2px, [blocker], true, SETTLE_FRAMES)).toBe(true);
  });

  it('shows a hidden label 3 px clear once its box has sat still for 30 frames', () => {
    // Exactly at the settle margin the grown box only touches the blocker edge,
    // which does not count as an overlap, so the settled label shows again.
    const clear3px = { x: 87, y: 100, w: 10, h: 10 };
    expect(decideHiddenByOverlap(clear3px, [blocker], true, SETTLE_FRAMES)).toBe(false);
  });

  it('does not flicker when a visible label jitters ±0.5 px around a blocker edge', () => {
    // A label sitting on the edge jitters between 0.5 px clear and 0.5 px
    // overlap every frame while its box stays "still" (≤1 px moves). It hides
    // once on the first overlap and then stays hidden instead of showing and
    // hiding again on every frame.
    const clearHalf = { x: 89.5, y: 100, w: 10, h: 10 };
    const overlapHalf = { x: 90.5, y: 100, w: 10, h: 10 };
    let hidden = false;
    let changes = 0;
    for (let i = 0; i < 40; i++) {
      const box = i % 2 === 0 ? clearHalf : overlapHalf;
      const next = decideHiddenByOverlap(box, [blocker], hidden, SETTLE_FRAMES);
      if (next !== hidden) changes += 1;
      hidden = next;
    }
    expect(changes).toBeLessThanOrEqual(1);
  });

  it('does not flicker when a hidden label jitters ±0.5 px around a blocker edge', () => {
    // A hidden label on the edge stays hidden through the whole jitter — it
    // never shows, so its state never changes.
    const clearHalf = { x: 89.5, y: 100, w: 10, h: 10 };
    const overlapHalf = { x: 90.5, y: 100, w: 10, h: 10 };
    let hidden = true;
    let changes = 0;
    for (let i = 0; i < 40; i++) {
      const box = i % 2 === 0 ? clearHalf : overlapHalf;
      const next = decideHiddenByOverlap(box, [blocker], hidden, SETTLE_FRAMES);
      if (next !== hidden) changes += 1;
      hidden = next;
    }
    expect(changes).toBe(0);
  });
});

describe('nextOverlapState', () => {
  const blocker = { x: 100, y: 100, w: 50, h: 50 };
  const far = { x: 0, y: 0, w: 10, h: 10 };
  const touching = { x: 90, y: 90, w: 20, h: 20 };
  // 8 px clear of the blocker, inside the dead band.
  const near = { x: 80, y: 100, w: 12, h: 10 };

  it('starts unhidden with 0 still frames for a clear box', () => {
    expect(nextOverlapState(undefined, far, [blocker])).toEqual({
      hidden: false,
      lastBox: far,
      stillFrames: 0,
    });
  });

  it('counts still frames while the box sits still', () => {
    const first = nextOverlapState(undefined, far, [blocker]);
    const second = nextOverlapState(first, { x: 1, y: 0, w: 10, h: 10 }, [blocker]);
    expect(second.stillFrames).toBe(1);
    expect(second.hidden).toBe(false);
  });

  it('resets the still count when the box moves more than 1 px', () => {
    const first = nextOverlapState(undefined, far, [blocker]);
    const moved = nextOverlapState(first, { x: 0, y: 0, w: 10, h: 10 }, [blocker]);
    expect(moved.stillFrames).toBe(1);
    const jumped = nextOverlapState(moved, { x: 5, y: 0, w: 10, h: 10 }, [blocker]);
    expect(jumped.stillFrames).toBe(0);
  });

  it('resets the still count when the size changes', () => {
    const first = nextOverlapState(undefined, far, [blocker]);
    const resized = nextOverlapState(first, { x: 0, y: 0, w: 11, h: 10 }, [blocker]);
    expect(resized.stillFrames).toBe(0);
  });

  it('hides a label that really overlaps and keeps counting still frames', () => {
    const first = nextOverlapState(undefined, touching, [blocker]);
    expect(first.hidden).toBe(true);
    expect(first.stillFrames).toBe(0);
    const second = nextOverlapState(first, touching, [blocker]);
    expect(second.hidden).toBe(true);
    expect(second.stillFrames).toBe(1);
  });

  it('shows a settled hidden label once it is clear by the settle margin', () => {
    let state: LabelOverlapState | undefined;
    state = nextOverlapState(state, touching, [blocker]);
    expect(state.hidden).toBe(true);
    state = nextOverlapState(state, near, [blocker]);
    expect(state.hidden).toBe(true);
    for (let i = 0; i < SETTLE_FRAMES; i++) {
      state = nextOverlapState(state, near, [blocker]);
    }
    expect(state.hidden).toBe(false);
    expect(state.stillFrames).toBe(SETTLE_FRAMES);
  });

  it('keeps an exempt label visible but still tracks its box', () => {
    const first = nextOverlapState(undefined, touching, [blocker], true);
    expect(first.hidden).toBe(false);
    expect(first.stillFrames).toBe(0);
    const second = nextOverlapState(first, touching, [blocker], true);
    expect(second.hidden).toBe(false);
    expect(second.stillFrames).toBe(1);
    expect(second.lastBox).toEqual(touching);
  });
});
