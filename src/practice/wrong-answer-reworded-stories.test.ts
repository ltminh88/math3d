// The wrong-answer diagnosis reads the operation from the story, so a story
// told with another verb must keep its diagnosis: a shop that gets goods in, a
// garden that harvests and a factory that produces all add, like a child who
// buys; and the last question of a two-child story, which now names the child
// left with the things, is still diagnosed as the last step.
import { describe, expect, test } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { renderNumbersPrompt } from '../numbers/numbers-strings';
import type { StepAnswer } from '../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';

const wpItem = (
  tier: SkillTier,
  story: PromptRef,
  steps: ReasoningStep[],
  work: number[] = [],
): PracticeItem => ({ skillId: 'add-sub-1000-wp', tier, story, steps, work });

const num = (key: string, answer: number): ReasoningStep => ({
  kind: 'number',
  prompt: { key },
  answer,
});

const explain = (item: PracticeItem, stepIndex: number, answer: StepAnswer) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex,
    answer,
    missNumber: 1,
  });

const place = (p: string): string => renderNumbersPrompt({ key: `item_${p}` });

describe('wrong-answer diagnosis of reworded stories', () => {
  test('getting goods in, harvesting and producing add, like buying', () => {
    // 247 + 128 = 375; forgetting the carry into the tens gives 365.
    for (const [key, name] of [
      ['wpAddHave', 'An'],
      ['wpAddHaveRestock', 'o:bookshop'],
      ['wpAddHaveHarvest', 'o:garden'],
      ['wpAddHaveProduce', 'o:factory'],
    ] as const) {
      const item = wpItem(2, { key, params: { name, item: 'i:book', a: 247, b: 128 } }, [
        num('askTotal', 375),
      ]);
      expect(explain(item, 0, 365), key).toEqual({
        key: 'carryCheckAdd',
        params: { col: place('tens') },
      });
    }
  });

  test('a second delivery, harvest or production that is forgotten is an addition', () => {
    for (const [key, name] of [
      ['wpTwoStepAdd', 'o:school'],
      ['wpTwoStepAddRestock', 'o:bookshop'],
      ['wpTwoStepAddProduce', 'o:factory'],
    ] as const) {
      const item = wpItem(
        3,
        { key, params: { name, item: 'i:notebook', a: 247, b: 128, c: 150 } },
        [num('askAfterFirstBuy', 375), num('askFinalTotal', 525)],
        [375],
      );
      expect(explain(item, 1, 375), key).toEqual({
        key: 'carryChainForgotSecond',
        params: { op2: '+', c: 150 },
      });
    }
    const sells = wpItem(
      3,
      {
        key: 'wpTwoStepLeftRestockSell',
        params: { name: 'o:bookshop', item: 'i:pen', a: 247, b: 128, c: 150 },
      },
      [num('askAfterRestock', 375), num('askFinalLeft', 225)],
      [375],
    );
    expect(explain(sells, 1, 375)).toEqual({
      key: 'carryChainForgotSecond',
      params: { op2: '−', c: 150 },
    });
  });

  test('the last question of a two-child story is diagnosed as the last step', () => {
    for (let seed = 0; seed < 20; seed++) {
      const times = itemForSkill('wp-times-then-sub', mulberry32(seed), 1);
      const [a, n] = [Number(times.story.params?.a), Number(times.story.params?.n)];
      expect(explain(times, 1, a * n), `times #${seed}`).toEqual({
        key: 'wp2ForgotStep2',
        params: { a, n },
      });
      const divide = itemForSkill('wp-divide-then-sub', mulberry32(seed), 1);
      const [b, m] = [Number(divide.story.params?.a), Number(divide.story.params?.n)];
      expect(explain(divide, 1, b * m - b), `divide #${seed}`).toEqual({
        key: 'wp2MulInsteadDivide',
        params: { a: b, n: m },
      });
    }
  });
});
