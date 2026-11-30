// Quick-check plan tests (boost, Phase 5B): order, adaptive walk, cap, unchecked.
import { describe, expect, it } from 'vitest';
import {
  ADD_SUB_PROBES,
  createQuickCheckWalk,
  LENGTH_PROBES,
  QUICK_CHECK_MAX_ITEMS,
  quickCheckDue,
  quickCheckOrder,
  standardQuickCheckOrder,
} from './quick-check-plan';

describe('quick-check due', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const now = 1796000000000;

  it('due when never done', () => {
    expect(quickCheckDue(undefined, now)).toBe(true);
  });

  it('not due within 14 days', () => {
    expect(quickCheckDue(now - 13 * DAY, now)).toBe(false);
  });

  it('due at exactly 14 days', () => {
    expect(quickCheckDue(now - 14 * DAY, now)).toBe(true);
  });
});

describe('quick-check order', () => {
  it('standard order is A A L x4', () => {
    const order = standardQuickCheckOrder();
    expect(order).toHaveLength(12);
    for (let block = 0; block < 4; block++) {
      expect(order[block * 3]?.family).toBe('add');
      expect(order[block * 3 + 1]?.family).toBe('add');
      expect(order[block * 3 + 2]?.family).toBe('length');
    }
    expect(order.map((p) => p.id)).toEqual([
      ...ADD_SUB_PROBES.slice(0, 2).map((p) => p.id),
      LENGTH_PROBES[0]?.id,
      ...ADD_SUB_PROBES.slice(2, 4).map((p) => p.id),
      LENGTH_PROBES[1]?.id,
      ...ADD_SUB_PROBES.slice(4, 6).map((p) => p.id),
      LENGTH_PROBES[2]?.id,
      ...ADD_SUB_PROBES.slice(6, 8).map((p) => p.id),
      LENGTH_PROBES[3]?.id,
    ]);
  });

  it('unchecked probes from last time come first, rest stays A A L', () => {
    const order = quickCheckOrder([
      'add-sub-bug-choice:second-regroup-dropped',
      'meas-len-compare:ignore-unit',
    ]);
    expect(order.slice(0, 2).map((p) => p.id)).toEqual([
      'add-sub-bug-choice:second-regroup-dropped',
      'meas-len-compare:ignore-unit',
    ]);
    expect(order).toHaveLength(12);
    expect(new Set(order.map((p) => p.id)).size).toBe(12);
  });

  it('unknown prioritized ids are ignored', () => {
    expect(quickCheckOrder(['no-such-probe'])).toHaveLength(12);
  });
});

describe('quick-check walk', () => {
  const runWalk = (answers: readonly boolean[]): string[] => {
    const walk = createQuickCheckWalk(standardQuickCheckOrder());
    const shown: string[] = [];
    let last: boolean | null = null;
    for (const _ of answers) {
      const item = walk.next(last);
      if (!item) break;
      shown.push(`${item.probe.id}@${item.ladder ?? '-'}` + (item.retry ? ' (retry)' : ''));
      last = answers[shown.length - 1] as boolean;
    }
    return shown;
  };

  it('all correct: 12 items, no retries, add ladder jumps to 3 after the first correct', () => {
    const walk = createQuickCheckWalk(standardQuickCheckOrder());
    const tiers: number[] = [];
    let last: boolean | null = null;
    for (let i = 0; i < QUICK_CHECK_MAX_ITEMS; i++) {
      const item = walk.next(last);
      expect(item).not.toBeNull();
      tiers.push(item?.ladder ?? -1);
      last = true;
    }
    expect(walk.next(true)).toBeNull();
    expect(walk.shown).toBe(12);
    expect(walk.unchecked()).toHaveLength(0);
    // First add probe at ladder 1; every later add probe at ladder >= 3.
    const addLadders = tiers.filter((t) => t !== -1);
    expect(addLadders[0]).toBe(1);
    expect(addLadders.slice(1).every((t) => t >= 3)).toBe(true);
  });

  it('wrong add answer inserts one retry of the same bug and ladder, then moves on', () => {
    const walk = createQuickCheckWalk(standardQuickCheckOrder());
    const first = walk.next(null);
    expect(first?.probe.id).toBe('add-sub-bug-choice:forgot-carry');
    expect(first?.retry).toBe(false);
    const retry = walk.next(false);
    expect(retry?.probe.id).toBe('add-sub-bug-choice:forgot-carry');
    expect(retry?.retry).toBe(true);
    expect(retry?.ladder).toBe(first?.ladder);
    const third = walk.next(false);
    expect(third?.probe.id).toBe('add-sub-bug-choice:carry-not-added');
    expect(third?.retry).toBe(false);
  });

  it('a wrong answer on a retry does not insert a third attempt', () => {
    const walk = createQuickCheckWalk(standardQuickCheckOrder());
    walk.next(null);
    walk.next(false);
    const afterRetry = walk.next(false);
    expect(afterRetry?.probe.id).not.toBe('add-sub-bug-choice:forgot-carry');
  });

  it('wrong length answer has no retry', () => {
    const walk = createQuickCheckWalk(standardQuickCheckOrder());
    walk.next(null);
    walk.next(true);
    const length = walk.next(true);
    expect(length?.probe.family).toBe('length');
    const next = walk.next(false);
    expect(next?.retry).toBe(false);
    expect(next?.probe.id).toBe('add-sub-bug-choice:smaller-from-larger');
  });

  it('cap counts retries: a wrong answer early leaves the last probe unchecked', () => {
    const shown = runWalk([false, ...Array.from({ length: 11 }, () => true)]);
    expect(shown).toHaveLength(12);
    expect(shown[1]).toContain('(retry)');
    const walk = createQuickCheckWalk(standardQuickCheckOrder());
    let last: boolean | null = null;
    const answers = [false, ...Array.from({ length: 11 }, () => true)];
    for (let i = 0; i < 12; i++) {
      const item = walk.next(last);
      if (!item) break;
      last = answers[i] as boolean;
    }
    expect(walk.next(last)).toBeNull();
    expect(walk.unchecked().map((p) => p.id)).toEqual(['meas-len-compare:ignore-unit']);
  });

  it('ladder drops back after a wrong answer', () => {
    // A custom order of base-1 add probes, so the boost and the drop are
    // both visible on the same ladder.
    const order = [
      ADD_SUB_PROBES[0] as (typeof ADD_SUB_PROBES)[number],
      ADD_SUB_PROBES[2] as (typeof ADD_SUB_PROBES)[number],
      LENGTH_PROBES[0] as (typeof LENGTH_PROBES)[number],
      ADD_SUB_PROBES[6] as (typeof ADD_SUB_PROBES)[number],
    ];
    const walk = createQuickCheckWalk(order);
    walk.next(null); // forgot-carry @1
    const second = walk.next(true); // smaller-from-larger boosted @3
    expect(second?.ladder).toBe(3);
    const retry = walk.next(false); // wrong -> retry @3
    expect(retry?.ladder).toBe(3);
    expect(retry?.retry).toBe(true);
    const length = walk.next(false); // retry wrong -> move on, boost dropped
    expect(length?.probe.family).toBe('length');
    const last = walk.next(true); // misaligned back at its base @1
    expect(last?.probe.id).toBe('add-sub-bug-choice:misaligned-columns');
    expect(last?.ladder).toBe(1);
  });
});
