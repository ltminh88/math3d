// Fresh draw in lesson + daily runs (anti-repeat Phase 3): the run's items
// come from skillPlan with the skill's `seen` plus the run's own shown set,
// and the round's outcome carries the item so the recorder stores it into
// `seen` (Phase 2) — a replay the same day draws a new set.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { ReasoningRoundFlow } from '../levels/shared/reasoning-round-flow';
import { itemFingerprint, itemSignature } from '../practice/item-fingerprint';
import { itemForSkill } from '../practice/item-for-skill';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { skillPlan } from './daily-skill-item';

/** Draws `n` items the way the run does: one shared shown set, seen carried in. */
function drawRun(
  skillId: string,
  n: number,
  rng: () => number,
  seen: readonly number[] = [],
): string[] {
  const shown: number[] = [];
  const sigs: string[] = [];
  for (let i = 0; i < n; i++) {
    const plan = skillPlan(skillId, 1, rng, seen, shown);
    shown.push(itemFingerprint(plan.item));
    sigs.push(itemSignature(plan.item));
  }
  return sigs;
}

describe('skillPlan fresh draw (Phase 3)', () => {
  it('a 6-item run of mul-tens-mental T1 has 6 distinct items', () => {
    // Seed 1 is the control: plain itemForSkill draws only 3 distinct in 6.
    const plainRng = mulberry32(1);
    const plain = Array.from({ length: 6 }, () =>
      itemSignature(itemForSkill('mul-tens-mental', plainRng, 1)),
    );
    expect(new Set(plain).size).toBe(3);
    const fresh = drawRun('mul-tens-mental', 6, mulberry32(1));
    expect(new Set(fresh).size).toBe(6);
  });

  it('with empty seen the first draw is identical to itemForSkill', () => {
    const rngA = mulberry32(7);
    const rngB = mulberry32(7);
    const plan = skillPlan('mul-tens-mental', 1, rngA);
    const plain = itemForSkill('mul-tens-mental', rngB, 1);
    expect(itemSignature(plan.item)).toBe(itemSignature(plain));
    expect(rngA()).toBe(rngB());
  });

  it('a pre-filled seen list is avoided on the next run', () => {
    // mul-tens-mental T1 has only 6 distinct items on main (Phase 7 widens
    // it after this lands), so a replay of it cannot avoid repeats — use
    // add-sub-1000, whose pool is large: the second run on a fresh stream
    // (the lesson seed moves with attempts, so a replay never replays the
    // same rng sequence) must share no item with the first.
    const first = drawRun('add-sub-1000', 6, mulberry32(2));
    const shown: number[] = [];
    const rng = mulberry32(2);
    const fps: number[] = [];
    for (let i = 0; i < 6; i++) {
      const plan = skillPlan('add-sub-1000', 1, rng, [], shown);
      fps.push(itemFingerprint(plan.item));
      shown.push(fps[i] as number);
    }
    const second = drawRun('add-sub-1000', 6, mulberry32(3), fps);
    expect(second.some((s) => first.includes(s))).toBe(false);
  });
});

describe('round outcome carries the item (Phase 3)', () => {
  it('the finished outcome is the shown item, so the recorder stores seen', () => {
    const plan = skillPlan('mul-tens-mental', 1, mulberry32(3));
    const flow = new ReasoningRoundFlow(plan, () => 0);
    const steps = playableSteps(plan.item);
    let last = flow.answer({ stepIndex: 0, correct: true, answer: 1 });
    for (let i = 1; i < steps.length; i++)
      last = flow.answer({ stepIndex: i, correct: true, answer: 1 });
    expect(last.verdict).toBe('correct');
    expect(last.outcome?.item).toBe(plan.item);
  });
});
