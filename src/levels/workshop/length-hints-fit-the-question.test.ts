// The unit ladder ("1 m = 10 dm = 100 cm") is the rule of a length question only when a unit
// changes: choosing a unit, or adding lengths already in one unit, needs a rule of its own.
import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { LengthItem } from '../../measurement/length-scene-types';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import { workshopHintStrings } from './workshop-hint-strings';
import { workshopHint } from './workshop-hints';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const hs = workshopHintStrings(defineStrings);
const say = (ref: PromptRef): string => hs(ref.key as never, ref.params);

afterEach(() => setLanguage('vi'));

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
      expect(workshopHint(item, 3, 0)).toEqual({ key: 'h3PickUnit' });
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
      playableSteps(item).forEach((step, i) => {
        const next = workshopHint(item, 3, i);
        const to = step.prompt.params?.to;
        if (same) {
          expect(next).toEqual({ key: 'h3JoinOrCut' });
          expect(to ?? ua, 'asked in the unit of the story').toBe(ua);
        } else expect(next).toEqual({ key: 'h3OneUnitFirst', params: { to } });
      });
    }
    expect([...met].sort()).toEqual(['h2Ladder', 'h2SameUnit']);
  });

  it.each(['vi', 'en'] as const)(
    'no sentence names the unit it asks for or outgrows two lines (%s)',
    (lang) => {
      setLanguage(lang);
      for (const id of ['meas-len-choose-unit', 'meas-len-add-sub'])
        for (const item of items(id))
          playableSteps(item).forEach((_, i) => {
            const third = say(workshopHint(item, 3, i));
            expect(third.length, third).toBeLessThan(80);
            expect(third, id).not.toMatch(/[{}]|undefined/);
          });
      // The arm span and the nail are not among the things to measure; a hand span is (1 dm).
      expect(say({ key: 'h3PickUnit' })).not.toMatch(/gang tay|hand span/);
    },
  );
});
