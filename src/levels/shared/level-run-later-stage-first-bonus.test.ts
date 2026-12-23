// The one-time completion bonus belongs to stage 1, also when a child plays a later stage first
// (the workbooks open their stages from the main book's progress).
import { describe, expect, it } from 'vitest';
import { mulKey } from '../../learning/fact-key';
import { createSessionRecorder } from '../../learning/session-recorder';
import type { GameStore } from '../../store/game-store-api';
import { firstCompletionBonus, levelRunToCommit } from './level-run-result';

const NOW = 1_700_000_000_000;

const stageRun = (stage: number) => {
  const recorder = createSessionRecorder({
    profileId: 'p1',
    levelId: 'look-wb',
    sessionNo: 4,
    getStat: () => undefined,
    now: () => NOW,
    newId: () => `batch-${stage}`,
    coinKind: 'E',
    stage,
  });
  recorder.recordQuestion({
    factKey: mulKey(3, 4),
    ms: 2000,
    correct: true,
    firstTry: true,
    usedHint: false,
    wrongAnswers: [],
  });
  const run = levelRunToCommit(recorder, { completed: true });
  if (!run) throw new Error('expected a run');
  return run;
};

const storeWith = (completedAt: number) =>
  ({
    getSnapshot: () => ({ levelProgress: { 'look-wb': { completedAt } } }),
  }) as unknown as GameStore;

describe('completion bonus when a later stage is earned first', () => {
  it('pays nothing for stage 2, however often it is played, while stage 1 is not done', () => {
    for (let play = 0; play < 2; play++)
      expect(firstCompletionBonus('look-wb', stageRun(2))(storeWith(0))).toEqual({
        xp: 0,
        coins: 0,
      });
  });

  it('pays once, in E coins, when stage 1 is done afterwards', () => {
    expect(firstCompletionBonus('look-wb', stageRun(1))(storeWith(0))).toEqual({
      xp: 50,
      coins: 0,
      eCoins: 10,
    });
    expect(firstCompletionBonus('look-wb', stageRun(1))(storeWith(NOW))).toEqual({
      xp: 0,
      coins: 0,
    });
  });
});
