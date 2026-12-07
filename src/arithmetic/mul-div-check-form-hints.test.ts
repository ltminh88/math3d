// M8 hints: each second shape of the large mul/div skills has its own rung 2 (the
// rule) and rung 3 (the plan), and neither shows a number the child must find.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningHint } from '../levels/shared/reasoning-round-hints';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';

const TIERS: readonly SkillTier[] = [1, 2, 3];

function firstOfShape(skillId: string, tier: SkillTier, key: string): PracticeItem {
  for (let seed = 0; seed < 400; seed++) {
    const item = arithmeticItemForSkill(skillId, mulberry32(seed), tier);
    if (item.story.key === key) return item;
  }
  throw new Error(`no ${key} item for ${skillId} t${tier}`);
}

const choice = (step: ReasoningStep | undefined) => {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step;
};

describe('M8 hints: every new shape has its own rungs 2 and 3, never the answer', () => {
  const cases: readonly [string, string][] = [
    ['mul-4d-1d', 'checkFindDividend'],
    ['div-4d-1d', 'divDigitsFirst'],
    ['div-4d-1d-remainder', 'divRemPick'],
    ['div-reduce-times', 'reduceTimesOp'],
  ];
  for (const [id, key] of cases)
    for (const tier of TIERS)
      it(`${key} t${tier}`, () => {
        const item = firstOfShape(id, tier, key);
        const generic = reasoningHint(
          { ...item, skillId: 'add-sub-1000', story: { key: 'addCalc' } },
          2,
          0,
        );
        for (const [stepIndex] of item.steps.entries()) {
          const two = reasoningHint(item, 2, stepIndex);
          const three = reasoningHint(item, 3, stepIndex);
          expect(two).not.toBe(generic);
          expect(three).not.toBe(two);
          const answers = item.steps.map((s) =>
            s.kind === 'number' ? s.answer : choice(s).options.find((o) => o.correct)?.label,
          );
          for (const ans of answers)
            if (typeof ans === 'number') expect(`${two} ${three}`).not.toContain(String(ans));
        }
      });
});

describe('M8 remainder-pick rung 3', () => {
  it('names both checks, so the remainder-too-big option fails it (q-1, r+b also gives a)', () => {
    const item = firstOfShape('div-2d-1d-remainder', 1, 'divRemPick');
    const three = reasoningHint(item, 3, 0);
    expect(three).toContain('cộng số dư');
    expect(three).toContain('bé hơn số chia');
  });
});
