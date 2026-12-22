// The unit ladder ("1 m = 10 dm = 100 cm") is the rule of a length question only when a unit
// changes: choosing a unit, or adding lengths already in one unit, needs a rule of its own.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { LengthItem } from '../../measurement/length-scene-types';
import { itemForSkill } from '../../practice/item-for-skill';
import { workshopHint } from './workshop-hints';

const TIERS: readonly SkillTier[] = [1, 2, 3];

const items = (id: string): LengthItem[] =>
  TIERS.flatMap((tier) =>
    Array.from(
      { length: 120 },
      (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier) as LengthItem,
    ),
  );

describe('length hints fit the question', () => {
  it('choosing a unit is about the real size, not about converting', () => {
    for (const item of items('meas-len-choose-unit')) {
      const { n } = item.story.params ?? {};
      expect(workshopHint(item, 2, 0)).toEqual({ key: 'h2PickUnit', params: { n } });
      expect(workshopHint(item, 1, 0).key).toBe('h1');
      expect(workshopHint(item, 3, 0).key).toBe('h3Look');
    }
  });

  it('lengths already in one unit are not converted', () => {
    const met = new Set<string>();
    for (const item of items('meas-len-add-sub')) {
      const { ua, ub } = item.story.params ?? {};
      const same = item.story.key.startsWith('lenUnitExpr') || (ua !== undefined && ua === ub);
      const rule = workshopHint(item, 2, 0).key;
      met.add(rule);
      expect(rule, JSON.stringify(item.story)).toBe(same ? 'h2SameUnit' : 'h2Ladder');
      expect(workshopHint(item, 3, 0).key).toBe('h3Look');
    }
    expect([...met].sort()).toEqual(['h2Ladder', 'h2SameUnit']);
  });
});
