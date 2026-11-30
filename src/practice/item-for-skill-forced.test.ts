// Forced bug draws (boost, Phase 5B): every quick-check probe offers its
// bug as a wrong option, across many seeds. This pins the forced draw the
// run depends on — a probe whose bug never appears cannot diagnose it.
import { describe, expect, it } from 'vitest';
import { ADD_SUB_PROBES, LENGTH_PROBES, tierForLadder } from '../learning/quick-check-plan';
import { mulberry32 } from '../learning/seeded-rng';
import type { Misconception } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';

const offersBug = (item: PracticeItem, bug: Misconception): boolean =>
  item.steps.some((s) => s.kind === 'choice' && s.options.some((o) => o.misconception === bug));

describe('forced bug draws', () => {
  it.each(ADD_SUB_PROBES)('add probe $bug offers its bug', (probe) => {
    for (let seed = 1; seed <= 20; seed++) {
      const item = itemForSkill(
        'add-sub-bug-choice',
        mulberry32(seed),
        tierForLadder(probe.ladder),
        {
          forcedBugs: [probe.bug],
          ladder: probe.ladder,
        },
      );
      expect(offersBug(item, probe.bug)).toBe(true);
    }
  });

  it.each(LENGTH_PROBES)('length probe $bug offers its bug', (probe) => {
    for (let seed = 1; seed <= 20; seed++) {
      const item = itemForSkill(probe.skill, mulberry32(seed), 2, {
        forcedBugs: [probe.bug],
      });
      expect(offersBug(item, probe.bug)).toBe(true);
    }
  });

  it('a foreign forced bug falls back to a normal draw instead of breaking', () => {
    const item = itemForSkill('add-sub-bug-choice', mulberry32(1), 1, {
      forcedBugs: ['unit-factor'],
      ladder: 1,
    });
    expect(item.steps[0]?.kind).toBe('choice');
  });
});
