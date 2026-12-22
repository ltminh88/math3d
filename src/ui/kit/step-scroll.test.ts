import { describe, expect, it } from 'vitest';
import { type StepScrollView, stepScrollTop } from './step-scroll';

const view = (over: Partial<StepScrollView>): StepScrollView => ({
  hostTop: 100,
  hostBottom: 300,
  rowTop: 150,
  rowBottom: 250,
  scrollTop: 40,
  maxScrollTop: 400,
  ...over,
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

  it('aligns the bottom of a step taller than the area, done key first', () => {
    expect(stepScrollTop(view({ rowTop: 180, rowBottom: 520 }))).toBe(260);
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
});
