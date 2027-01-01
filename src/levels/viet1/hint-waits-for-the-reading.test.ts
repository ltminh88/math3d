// The hint glows after ten quiet seconds. A Vietnamese question is read first, and a text of thirty
// syllables takes a beginner three quarters of a minute: only then do the ten seconds begin.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { grade1ItemForSkill } from '../../grade1/grade1-item-for-skill';
import { defineStrings } from '../../i18n/i18n';
import { skillKey } from '../../learning/fact-key';
import { mulberry32 } from '../../learning/seeded-rng';
import { vietReadingMs, vietStepReadingMs } from '../../learning/viet1-reading-time';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { StepAnswerEvent } from '../../ui/kit/step-card';
import { vietItemForStage } from '../../viet1/viet-generators';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { numberfortStrings } from '../numberfort/numberfort-strings';
import {
  FakeElement,
  fakeLevelContext,
  must,
  stubDom,
} from '../shared/level-controller-test-harness';

vi.mock('../../ui/dialog-scenes/dialog-scene-registry', () => ({ renderScene: () => null }));

const QUIET = 10;

/** A question of a stage that is of the kind asked for. */
function vietnamese(stage: number, kind: string): PracticeItem {
  for (let seed = 1; seed < 400; seed += 1) {
    const item = vietItemForStage(stage, mulberry32(seed), 1, { voice: true });
    if ((item as { kind?: string }).kind === kind) return item as PracticeItem;
  }
  throw new Error(`no ${kind} in stage ${stage}`);
}

function play(item: PracticeItem) {
  stubDom();
  let glows = false;
  const panel = {
    showRound: vi.fn(),
    setFeedback: vi.fn(),
    offerHint: (on: boolean) => {
      glows = on;
    },
    clearHint: vi.fn(),
    showHint: vi.fn(),
    popReward: vi.fn(),
    setAnswered: vi.fn(),
    hint: new FakeElement(),
    sceneHost: new FakeElement(),
    cardHost: new FakeElement(),
  };
  const { skillId, tier } = item;
  const controller = new NumberfortRoundController(
    fakeLevelContext(1),
    numberfortStrings(defineStrings),
    [{ skillId, tier, factKey: skillKey(skillId), item }],
    panel as never,
    { onRoundDone: () => {}, onLevelDone: () => {} },
  );
  controller.startRound();
  const answer = (stepIndex: number, correct: boolean): void =>
    (controller as unknown as { answer(event: StepAnswerEvent): void }).answer({
      stepIndex,
      correct,
      answer: 0,
    });
  return { controller, panel, answer, glows: () => glows };
}

afterEach(() => vi.unstubAllGlobals());

describe('the hint of a question to read', () => {
  const text = vietnamese(17, 'passage-question');
  const reading = vietReadingMs(text) / 1000;

  it('offers itself ten quiet seconds after the text can have been read', () => {
    expect(reading).toBeGreaterThan(20);
    const { controller, glows } = play(text);
    controller.update(reading + QUIET - 0.1);
    expect(glows()).toBe(false);
    controller.update(0.2);
    expect(glows()).toBe(true);
  });

  it('can be asked for at any moment, and then the rest of the text is still to be read', () => {
    const { controller, panel, glows } = play(text);
    controller.update(3);
    controller.hint();
    expect(panel.showHint).toHaveBeenCalledTimes(1);
    controller.update(reading - 3 + QUIET - 0.1);
    expect(glows()).toBe(false);
    controller.update(0.2);
    expect(glows()).toBe(true);
  });

  it('does not come sooner because a finger touches the card', () => {
    const { controller, glows } = play(text);
    controller.update(3);
    controller.stillBusy();
    controller.update(reading - 3 + QUIET - 0.1);
    expect(glows()).toBe(false);
  });

  it('waits ten seconds anew for a child who is at work after reading', () => {
    const { controller, glows } = play(text);
    controller.update(reading + QUIET - 1);
    controller.stillBusy();
    controller.update(QUIET - 0.1);
    expect(glows()).toBe(false);
    controller.update(0.2);
    expect(glows()).toBe(true);
  });

  it('waits ten seconds anew after a hint, and after a wrong answer that had its hint', () => {
    const { controller, answer, glows } = play(text);
    controller.update(reading + QUIET - 1);
    controller.hint();
    controller.update(QUIET - 1);
    expect(glows()).toBe(false);
    answer(0, false);
    controller.update(QUIET - 0.1);
    expect(glows()).toBe(false);
    controller.update(0.2);
    expect(glows()).toBe(true);
  });

  it('is offered at once after a wrong answer, read or not', () => {
    const { controller, answer, glows } = play(text);
    controller.update(3);
    answer(0, false);
    expect(glows()).toBe(true);
  });

  it('waits for the second question about a text, not for the text again', () => {
    const pair = vietnamese(21, 'passage-pair');
    const [first, second] = [0, 1].map((step) => vietStepReadingMs(pair, step) / 1000);
    expect(must(second, 'second')).toBeGreaterThan(3);
    expect(must(first, 'first')).toBeGreaterThan(2 * must(second, 'second'));
    const { controller, answer, glows } = play(pair);
    controller.update(must(first, 'first') + 5);
    answer(0, true);
    controller.update(must(second, 'second') + QUIET - 0.1);
    expect(glows()).toBe(false);
    controller.update(0.2);
    expect(glows()).toBe(true);
  });
});

describe('the hint of a maths question', () => {
  it.each([
    ['the castle', itemForSkill('num-read-write-10000', mulberry32(1), 1)],
    ['the younger child', grade1ItemForSkill('g1-read-write-numbers', mulberry32(1), 1)],
  ])('offers itself after ten quiet seconds as ever: %s', (_, item) => {
    const { controller, glows } = play(item as PracticeItem);
    controller.update(QUIET - 0.1);
    expect(glows()).toBe(false);
    controller.update(0.2);
    expect(glows()).toBe(true);
  });
});

describe('the time to read a question step by step', () => {
  it('adds up to the time of the whole question, in every stage', () => {
    let twoSteps = 0;
    for (let stage = 1; stage <= 24; stage += 1)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 20; seed += 1) {
          const item = vietItemForStage(stage, mulberry32(seed), tier, { voice: true });
          const steps = playableSteps(item);
          if (steps.length > 1) twoSteps += 1;
          const sum = steps.reduce((ms, _, index) => ms + vietStepReadingMs(item, index), 0);
          expect(sum, `stage ${stage}, tier ${tier}, seed ${seed}`).toBe(vietReadingMs(item));
        }
    expect(twoSteps).toBeGreaterThan(5);
  });
});
