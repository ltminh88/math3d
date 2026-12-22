// A round has one hint ladder, but every step has its own sentence on each rung. A child who
// used all three hints on the first step could not ask on the second: only the first step's
// sentence was left on the screen.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { LAST_REASONING_RUNG, ReasoningRoundFlow } from './reasoning-round-flow';
import { reasoningHint } from './reasoning-round-hints';

const SKILL = 'wp-times-then-add';

function twoStepRound() {
  const item = itemForSkill(SKILL, mulberry32(9), 3);
  expect(playableSteps(item)).toHaveLength(2);
  const plan = { skillId: SKILL, tier: 3 as const, factKey: skillKey(SKILL), item };
  return { item, flow: new ReasoningRoundFlow(plan, () => 0) };
}

describe('hints on the second step of a round', () => {
  it('gives the second step its own last hint after the ladder was used up', () => {
    const { item, flow } = twoStepRound();
    const first = [1, 2, 3].map(() => flow.takeHint()).pop();
    expect(flow.canHint).toBe(false);
    flow.answer({ stepIndex: 0, correct: true, answer: 0 });
    expect(flow.canHint).toBe(true);
    const second = flow.takeHint();
    expect(second).toBe(reasoningHint(item, LAST_REASONING_RUNG, 1));
    expect(second).not.toBe(first);
    expect(flow.canHint).toBe(false);
  });

  it('does the same when the first step was shown after three misses', () => {
    const { flow } = twoStepRound();
    for (let rung = 0; rung < 3; rung++) flow.takeHint();
    for (const answer of [1, 2, 3]) flow.answer({ stepIndex: 0, correct: false, answer });
    expect(flow.canHint).toBe(true);
  });
});
