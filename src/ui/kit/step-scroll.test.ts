import { describe, expect, it } from 'vitest';
import { type StepScrollView, stepScrollTop } from './step-scroll';

const view = (over: Partial<StepScrollView>): StepScrollView => {
  const merged = {
    hostTop: 100,
    hostBottom: 300,
    rowTop: 150,
    rowBottom: 250,
    scrollTop: 40,
    maxScrollTop: 400,
    ...over,
  };
  return { promptBottom: merged.rowTop + 22, ...merged };
};

/** The view after scrolling to `target`: the row shifts by the same delta. */
const scrolled = (v: StepScrollView, target: number): StepScrollView => ({
  ...v,
  rowTop: v.rowTop - (target - v.scrollTop),
  rowBottom: v.rowBottom - (target - v.scrollTop),
  promptBottom: v.promptBottom - (target - v.scrollTop),
  scrollTop: target,
});

describe('stepScrollTop', () => {
  it('does not scroll when the step already shows whole', () => {
    expect(stepScrollTop(view({}))).toBeNull();
    expect(stepScrollTop(view({ rowTop: 100, rowBottom: 300 }))).toBeNull();
  });

  it('scrolls down just enough when the step hangs below the area', () => {
    expect(stepScrollTop(view({ rowTop: 220, rowBottom: 380 }))).toBe(120);
  });

  it('scrolls up just enough when the step sits above the area', () => {
    expect(stepScrollTop(view({ rowTop: 60, rowBottom: 200, scrollTop: 90 }))).toBe(50);
  });

  it('aligns the bottom of a step a little taller than the area, done key first', () => {
    // 205 tall in a 200 area: 5 px over, so the bottom (input and done
    // key) shows whole and the prompt top hangs 5 px above.
    expect(stepScrollTop(view({ rowTop: 180, rowBottom: 385 }))).toBe(125);
  });

  it('aligns the top of a much taller fresh step, prompt first', () => {
    // 270 tall in a 200 area: bottom-aligning would scroll the prompt
    // 70 px out of sight, so a fresh step aligns its top instead.
    expect(stepScrollTop(view({ rowTop: 220, rowBottom: 490 }), true)).toBe(160);
  });

  it('leaves a much taller step alone while its prompt shows', () => {
    // On resize or a wrong answer the child may be reading the prompt;
    // scrolling then would make it vanish under them.
    expect(stepScrollTop(view({ rowTop: 100, rowBottom: 370, scrollTop: 160 }))).toBeNull();
    expect(stepScrollTop(view({ rowTop: 150, rowBottom: 420, scrollTop: 0 }))).toBeNull();
  });

  it('leaves a much taller step alone while it covers the area', () => {
    expect(stepScrollTop(view({ rowTop: 30, rowBottom: 300, scrollTop: 230 }))).toBeNull();
    expect(stepScrollTop(view({ rowTop: 50, rowBottom: 320, scrollTop: 210 }))).toBeNull();
  });

  it('aligns the top of a much taller step whose prompt is out of sight', () => {
    // The prompt itself hangs below the area, so nothing readable shows.
    expect(stepScrollTop(view({ rowTop: 290, rowBottom: 560, scrollTop: 0 }))).toBe(190);
  });

  it('clamps to the scrollable range', () => {
    expect(stepScrollTop(view({ rowTop: 220, rowBottom: 380, maxScrollTop: 90 }))).toBe(90);
    expect(stepScrollTop(view({ rowTop: 20, rowBottom: 160, scrollTop: 30 }))).toBe(0);
  });

  it('does not scroll when the clamp leaves it where it is', () => {
    expect(
      stepScrollTop(view({ rowTop: 220, rowBottom: 380, scrollTop: 90, maxScrollTop: 90 })),
    ).toBeNull();
  });

  it('is idempotent: a second call right after the first returns null', () => {
    const cases: [StepScrollView, boolean][] = [
      // Step fits the area, hanging below it.
      [view({ rowTop: 220, rowBottom: 380 }), false],
      // Step 5 px taller than the area.
      [view({ rowTop: 180, rowBottom: 385 }), false],
      [view({ rowTop: 180, rowBottom: 385 }), true],
      // Step 70 px taller than the area, fresh and on resize.
      [view({ rowTop: 220, rowBottom: 490 }), true],
      [view({ rowTop: 290, rowBottom: 560, scrollTop: 0 }), false],
    ];
    for (const [v, fresh] of cases) {
      const target = stepScrollTop(v, fresh);
      expect(target).not.toBeNull();
      expect(stepScrollTop(scrolled(v, target as number), fresh)).toBeNull();
      // And the other call kind right after must not pull it back either.
      expect(stepScrollTop(scrolled(v, target as number), !fresh)).toBeNull();
    }
  });
});
