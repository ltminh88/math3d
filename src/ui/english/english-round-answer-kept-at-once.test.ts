// An English answer is recorded when the child gives it, as in the maths levels: what comes after it
// (hearing the word, reading what it means, looking for Next) neither loses it nor makes it slow.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitForSkill } from '../../english/content/units';
import { generateItem } from '../../english/engine/item-generators';
import type { EnglishItem } from '../../english/english-types';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { playEnglishRound } from './english-run-round';
import type { EnglishRoundContext } from './english-run-round-types';
import { createEnglishRunSpeech } from './english-run-speech';
import { buildEnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';
import type { EnglishWidgetHooks } from './english-widget-layout';

const board = vi.hoisted(() => ({ hooks: null as unknown }));
vi.mock('./english-widget-mount', () => ({
  mountWidget: (_item: EnglishItem, hooks: EnglishWidgetHooks) => {
    board.hooks = hooks;
    return {
      element: document.createElement('div'),
      revealAnswer: () => {},
      showGloss: () => {},
      helpOnce: () => false,
      destroy: () => {},
    };
  },
}));

const SKILL = 'en-letters-a-d';

/** One round on the screen, its question already asked. */
async function asked() {
  const unit = unitForSkill(SKILL);
  const item = generateItem(SKILL, 'letter-pick', 1, unit, mulberry32(11));
  if (item.kind !== 'letter-pick') throw new Error('a letter question was asked for');
  const outcomes: QuestionOutcome[] = [];
  const shell = buildEnglishRunShell(document as unknown as Document, { onParentUnlock: () => {} });
  const speaker = {
    isAvailable: () => false,
    speak: async () => 'started',
    dispose: () => {},
  } as unknown as EnglishSpeaker;
  let left = false;
  const ctx: EnglishRoundContext = {
    round: 0,
    total: 1,
    planner: { next: () => ({ skillId: SKILL, kind: 'letter-pick', source: 'own' }) },
    last: null,
    unit,
    bookId: 'cec',
    learning: {
      stats: () => ({}),
      sessionNo: 1,
      planSession: () => [],
      record: (outcome: QuestionOutcome) => outcomes.push(outcome),
      rng: mulberry32(1),
    } as unknown as LevelLearning,
    packItems: [item],
    packRefItems: [item],
    packGate: { stage: 1, itemStages: [1] },
    usedPack: new Set<number>(),
    shown: [],
    lastRun: createLastRunItems(null).begin('round'),
    shell,
    speaker,
    speech: createEnglishRunSpeech(speaker, shell.say),
    aborted: () => left,
    setLive: () => {},
  };
  const round = playEnglishRound(ctx);
  await new Promise((resolve) => setTimeout(resolve, 0));
  const hooks = board.hooks as EnglishWidgetHooks;
  const pick = (index: number) => hooks.onAttempt({ kind: 'letter-pick', index });
  return {
    outcomes,
    wrong: () => pick(item.choices.findIndex((letter) => letter !== item.answer)),
    right: () => {
      pick(item.choices.indexOf(item.answer));
      hooks.onSolved();
    },
    next: () => {
      shell.resolveNext();
      return round;
    },
    leave: () => {
      left = true;
      shell.resolveNext();
      return round;
    },
  };
}

describe('an English answer is kept when it is given', () => {
  beforeEach(() => stubDom());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a right answer is recorded before Next, and once', async () => {
    const round = await asked();
    round.wrong();
    expect(round.outcomes).toEqual([]);
    round.right();
    expect(round.outcomes).toMatchObject([{ correct: true, firstTry: false, missCount: 1 }]);
    expect(await round.next()).toMatchObject({ aborted: false, correct: true });
    expect(round.outcomes).toHaveLength(1);
  });

  it('an answer shown after the last try is recorded as it is shown', async () => {
    const round = await asked();
    for (let miss = 0; miss < 3; miss += 1) round.wrong();
    expect(round.outcomes).toMatchObject([{ correct: false, missCount: 3 }]);
    expect(await round.next()).toMatchObject({ aborted: false, correct: false });
    expect(round.outcomes).toHaveLength(1);
  });

  it('leaving after the answer keeps it; a question left open is not recorded', async () => {
    const answered = await asked();
    answered.right();
    expect(await answered.leave()).toMatchObject({ aborted: true });
    expect(answered.outcomes).toHaveLength(1);

    const open = await asked();
    open.wrong();
    expect(await open.leave()).toMatchObject({ aborted: true });
    expect(open.outcomes).toEqual([]);
  });

  it('the time is that of the answer, not of the wait before Next', async () => {
    const clock = vi.spyOn(performance, 'now').mockReturnValue(1_000);
    const round = await asked();
    clock.mockReturnValue(4_000);
    round.right();
    clock.mockReturnValue(20_000);
    await round.next();
    expect(round.outcomes).toMatchObject([{ ms: 3_000 }]);
  });
});
