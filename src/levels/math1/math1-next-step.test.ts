// A question of two steps in the round controller of the castle: a level that reads aloud says what
// the next step asks as well, and a child who is busy with the picture is not offered a hint yet.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { skillKey } from '../../learning/fact-key';
import type { PracticeItem } from '../../practice/practice-scene';
import type { StepAnswerEvent } from '../../ui/kit/step-card';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { numberfortStrings } from '../numberfort/numberfort-strings';
import { FakeElement, fakeLevelContext, stubDom } from '../shared/level-controller-test-harness';

vi.mock('../../ui/dialog-scenes/dialog-scene-registry', () => ({ renderScene: () => null }));

const cs = numberfortStrings(defineStrings);
const SKILL = 'g1-count-to-5';
const TWO_STEPS: PracticeItem = {
  skillId: SKILL,
  tier: 1,
  story: { key: 'howMany', params: { thing: 't:apple' } },
  steps: [
    { kind: 'number', prompt: { key: '' }, answer: 3 },
    { kind: 'number', prompt: { key: '' }, answer: 4 },
  ],
  work: [],
};

function run(nextStepAloud?: (stepIndex: number) => string) {
  stubDom();
  const ctx = fakeLevelContext(1);
  const offered: boolean[] = [];
  const hint = new FakeElement();
  const panel = {
    showRound: vi.fn(),
    setFeedback: vi.fn(),
    offerHint: (on: boolean) => offered.push(on),
    clearHint: vi.fn(),
    showHint: vi.fn(),
    popReward: vi.fn(),
    setAnswered: vi.fn(),
    hint,
    sceneHost: new FakeElement(),
    cardHost: new FakeElement(),
  };
  const plan = { skillId: SKILL, tier: 1 as const, factKey: skillKey(SKILL), item: TWO_STEPS };
  const controller = new NumberfortRoundController(ctx, cs, [plan], panel as never, {
    onRoundDone: () => {},
    onLevelDone: () => {},
    ...(nextStepAloud ? { nextStepAloud } : {}),
  });
  controller.startRound();
  const told = vi.mocked(ctx.announce);
  told.mockClear();
  offered.splice(0);
  const answer = (given: number): void =>
    (controller as unknown as { answer(event: StepAnswerEvent): void }).answer({
      stepIndex: 0,
      correct: given === 3,
      answer: given,
    });
  return { controller, told, answer, offered };
}

afterEach(() => vi.unstubAllGlobals());

describe('the next step of a question', () => {
  it('is told after a right answer', () => {
    const { answer, told } = run((step) => `step ${step + 1}, please`);
    answer(3);
    expect(told.mock.calls).toEqual([['step 2, please']]);
  });

  it('is told in one breath with the words about a shown answer', () => {
    const { answer, told } = run((step) => `step ${step + 1}, please`);
    for (const wrong of [1, 2, 5]) answer(wrong);
    expect(told.mock.calls.at(-1)).toEqual([`${cs('revealed')} step 2, please`]);
  });

  it('is not told in the castle, where the children read', () => {
    const { answer, told } = run();
    answer(3);
    expect(told).not.toHaveBeenCalled();
  });
});

describe('the hint that offers itself', () => {
  it('waits while the child is still at work on the picture', () => {
    const { controller, offered } = run();
    controller.update(9);
    controller.stillBusy();
    controller.update(9);
    expect(offered).toEqual([]);
    controller.update(9);
    expect(offered).toEqual([true]);
  });
});
