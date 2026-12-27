// A question with things to count gives the child time to touch them all before the answer counts
// as slow, in a level and in daily practice alike: both record through the same recorder.
import { describe, expect, it } from 'vitest';
import { type Grade1Item, NO_PROMPT } from '../grade1/grade1-item';
import type { Grade1Scene } from '../grade1/pictures/grade1-scenes';
import { ReasoningRoundFlow } from '../levels/shared/reasoning-round-flow';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import type { PracticeItem } from '../practice/practice-scene';
import { createQuizAnswerBatch } from '../quiz/quiz-answer-batch';
import { newFactStat } from './leitner-box';
import { createSessionRecorder, type QuestionOutcome } from './session-recorder';

const KEY = 'sk:g1-count-to-5';
const nineApples: Grade1Scene = {
  kind: 'g1-things-to-count',
  thing: 'apple',
  count: 9,
  layout: 'rows',
};
const askingFor = (answer: number, scene?: Grade1Scene): Grade1Item => ({
  skillId: 'g1-count-to-5',
  tier: 1,
  story: { key: 'howMany' },
  steps: [{ kind: 'number', prompt: NO_PROMPT, answer }],
  work: [],
  hints: [],
  ...(scene ? { scene } : {}),
});
const NINE_APPLES = askingFor(9, nineApples);
const FOUR_AND_THREE = askingFor(7);

/** What the round hands on when the child answers after `ms`, with `wrong` numbers tried before. */
function answeredAfter(item: PracticeItem, ms: number, wrong: number[] = []): QuestionOutcome {
  let clock = 5000;
  const plan: ReasoningRoundPlan = { skillId: item.skillId, tier: 1, factKey: KEY, item };
  const round = new ReasoningRoundFlow(plan, () => clock);
  for (const answer of wrong) round.answer({ stepIndex: 0, correct: false, answer });
  clock += ms;
  const step = item.steps[0];
  const answer = step?.kind === 'number' ? step.answer : 0;
  const { outcome } = round.answer({ stepIndex: 0, correct: true, answer });
  if (!outcome) throw new Error('the round did not end');
  return outcome;
}

const opts = {
  profileId: 'p1',
  sessionNo: 3,
  getStat: () => ({ ...newFactStat(), attempts: 4, box: 2 }),
  now: () => 1000,
  newId: () => 'batch-1',
};

/** Box and fluency of the skill after one question, from a level's run and from daily practice. */
function recorded(outcome: QuestionOutcome): { box?: number; fluent?: boolean } {
  const level = createSessionRecorder({ ...opts, levelId: 'math1' });
  level.recordQuestion(outcome);
  const practice = createQuizAnswerBatch(opts);
  practice.recordQuestion(outcome, { xp: 10, coins: 5 });
  const [a, b] = [level.finish(), practice.finish()].map(({ delta, local }) => ({
    box: delta.facts[KEY]?.box,
    fluent: local[KEY]?.fluent,
    ms: delta.facts[KEY]?.ms,
  }));
  expect(b).toEqual(a);
  expect(a?.ms).toBe(Math.round(outcome.ms));
  return { box: a?.box, fluent: a?.fluent };
}

describe('the pace of a question with things to count', () => {
  it('moves nine things counted right in 20 s up a box', () => {
    expect(recorded(answeredAfter(NINE_APPLES, 20_000))).toEqual({ box: 3, fluent: false });
    expect(recorded(answeredAfter(NINE_APPLES, 21_500))).toEqual({ box: 2, fluent: false });
    expect(recorded(answeredAfter(NINE_APPLES, 16_000))).toEqual({ box: 3, fluent: true });
  });

  it('keeps the old marks for a sum without a picture', () => {
    expect(recorded(answeredAfter(FOUR_AND_THREE, 9000))).toEqual({ box: 2, fluent: false });
    expect(recorded(answeredAfter(FOUR_AND_THREE, 7999))).toEqual({ box: 3, fluent: false });
    expect(recorded(answeredAfter(FOUR_AND_THREE, 2999))).toEqual({ box: 3, fluent: true });
  });

  it('gives a miss no box, however long the counting may take', () => {
    expect(recorded(answeredAfter(NINE_APPLES, 10_000, [8])).box).toBe(1);
  });
});
