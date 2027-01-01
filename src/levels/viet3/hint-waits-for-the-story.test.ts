// The bulb of a story question: a child reads for two minutes before the first of its four
// questions, and the other three are about a text that has been read.
import { afterEach, expect, it, vi } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { skillKey } from '../../learning/fact-key';
import { readingMs } from '../../learning/reading-time';
import { mulberry32 } from '../../learning/seeded-rng';
import { planReadingRun } from '../../viet3/reading-run';
import { STAGE1_STORIES } from '../../viet3/stories-stage1';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { numberfortStrings } from '../numberfort/numberfort-strings';
import {
  FakeElement,
  fakeLevelContext,
  must,
  stubDom,
} from '../shared/level-controller-test-harness';
import type { LevelLearning } from '../shared/level-types';

vi.mock('../../ui/dialog-scenes/dialog-scene-registry', () => ({ renderScene: () => null }));

const QUIET = 10;

afterEach(() => vi.unstubAllGlobals());

it('glows ten quiet seconds after the story can have been read, and sooner at the next question', () => {
  stubDom();
  const rounds = planReadingRun(
    { stats: () => ({}), rng: mulberry32(1) } as unknown as LevelLearning,
    1,
    STAGE1_STORIES,
  );
  const [story, next] = rounds.map(({ item }) => readingMs(item) / 1000);
  expect(must(story, 'the story')).toBeGreaterThan(80);
  expect(must(next, 'the next question')).toBeLessThan(40);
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
  for (const [at, seconds] of [story, next].entries()) {
    const round = must(rounds[at], 'round');
    const controller = new NumberfortRoundController(
      fakeLevelContext(1),
      numberfortStrings(defineStrings),
      [{ ...round, factKey: skillKey(round.skillId) }],
      panel as never,
      { onRoundDone: () => {}, onLevelDone: () => {} },
    );
    controller.startRound();
    controller.update(must(seconds, 'seconds') + QUIET - 0.1);
    expect(glows, `question ${at + 1}`).toBe(false);
    controller.update(0.2);
    expect(glows, `question ${at + 1}`).toBe(true);
    glows = false;
  }
});
