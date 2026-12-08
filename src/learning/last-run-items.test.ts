// The last run of each scope (no-repeat plan, phase 02): what a run showed, so
// the next run of the same lesson / daily / stage can draw around it.
import { describe, expect, it } from 'vitest';
import { createLastRunItems, LAST_RUN_ITEMS_KEPT, mergeAvoid, NO_LAST_RUN } from './last-run-items';

/** Plays one run of `scope` showing `fps`; returns the run's `previous`. */
function play(
  items: ReturnType<typeof createLastRunItems>,
  scope: string,
  fps: number[],
): readonly number[] {
  const run = items.begin(scope);
  for (const fp of fps) run.record(fp);
  return run.previous;
}

describe('createLastRunItems', () => {
  it('a scope never played has no previous run', () => {
    expect(createLastRunItems(null).begin('p1:lesson:5').previous).toEqual([]);
  });

  it('the next run gets the items the last run showed, in show order', () => {
    const items = createLastRunItems(null);
    play(items, 'p1:lesson:5', [11, 12, 13]);
    expect(items.begin('p1:lesson:5').previous).toEqual([11, 12, 13]);
  });

  it('a run that showed nothing keeps the list of the run before', () => {
    const items = createLastRunItems(null);
    play(items, 'p1:daily', [1, 2, 3]);
    play(items, 'p1:daily', []);
    expect(items.begin('p1:daily').previous).toEqual([1, 2, 3]);
  });

  it('the first item of a new run replaces the old list (a run left early counts)', () => {
    const items = createLastRunItems(null);
    play(items, 'p1:daily', [1, 2, 3]);
    expect(play(items, 'p1:daily', [4])).toEqual([1, 2, 3]);
    expect(items.begin('p1:daily').previous).toEqual([4]);
  });

  it("a run's previous list stays fixed while the run records", () => {
    const items = createLastRunItems(null);
    play(items, 's', [1, 2]);
    const run = items.begin('s');
    run.record(3);
    run.record(4);
    expect(run.previous).toEqual([1, 2]);
  });

  it(`keeps the newest ${LAST_RUN_ITEMS_KEPT} items of a long run`, () => {
    const items = createLastRunItems(null);
    const fps = Array.from({ length: LAST_RUN_ITEMS_KEPT + 5 }, (_, i) => 100 + i);
    play(items, 's', fps);
    const previous = items.begin('s').previous;
    expect(previous).toHaveLength(LAST_RUN_ITEMS_KEPT);
    expect(previous).toEqual(fps.slice(-LAST_RUN_ITEMS_KEPT));
  });

  it('an item shown twice in one run is kept once, at its newest place', () => {
    const items = createLastRunItems(null);
    play(items, 's', [1, 2, 1, 3]);
    expect(items.begin('s').previous).toEqual([2, 1, 3]);
  });

  it('scopes stay apart: two children, and daily vs a lesson', () => {
    const items = createLastRunItems(null);
    play(items, 'vu:lesson:5', [1, 2]);
    play(items, 'my:lesson:5', [7, 8]);
    play(items, 'vu:daily', [9]);
    expect(items.begin('vu:lesson:5').previous).toEqual([1, 2]);
    expect(items.begin('my:lesson:5').previous).toEqual([7, 8]);
    expect(items.begin('vu:daily').previous).toEqual([9]);
    expect(items.begin('my:daily').previous).toEqual([]);
  });

  it('NO_LAST_RUN has no previous run and records nothing', () => {
    NO_LAST_RUN.record(5);
    expect(NO_LAST_RUN.previous).toEqual([]);
  });
});

describe('mergeAvoid', () => {
  it('lists seen, then the previous run, then this run, oldest first', () => {
    expect(mergeAvoid([1, 2], [3, 4], [5])).toEqual([1, 2, 3, 4, 5]);
  });

  it('keeps each fingerprint once, at its newest place', () => {
    expect(mergeAvoid([1, 2, 3], [3, 4], [2, 5])).toEqual([1, 3, 4, 2, 5]);
  });

  it('with no previous run it is seen + shown, de-duplicated newest-last', () => {
    expect(mergeAvoid([1, 2, 2], [], [1])).toEqual([2, 1]);
    expect(mergeAvoid([], [], [])).toEqual([]);
  });
});
