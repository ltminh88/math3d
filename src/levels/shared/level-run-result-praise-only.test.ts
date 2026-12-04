import { describe, expect, it } from 'vitest';
import type { RewardPolicy } from '../../learning/reward-policy';
import { createSessionRecorder } from '../../learning/session-recorder';
import type { GameStore } from '../../store/game-store-api';
import { firstCompletionBonus, levelRunToCommit } from './level-run-result';

const firstClear = { getSnapshot: () => ({ levelProgress: {} }) } as unknown as GameStore;

function islandRun(policies: readonly (RewardPolicy | undefined)[]) {
  const r = createSessionRecorder({
    profileId: 'p1',
    levelId: 'island',
    sessionNo: 4,
    getStat: () => undefined,
    now: () => 1_700_000_000_000,
    newId: () => 'batch-1',
    coinKind: 'E',
  });
  for (const [i, rewardPolicy] of policies.entries()) {
    r.recordQuestion({
      factKey: `sk:en-letters-${i}`,
      ms: 2000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
      rewardPolicy,
    });
  }
  const run = levelRunToCommit(r, { completed: true });
  if (!run) throw new Error('expected a run');
  return run;
}

describe('first-clear bonus and the reward policy', () => {
  it('a stage played only with praise-only items pays no first-clear bonus', () => {
    const run = islandRun(['praise-only', 'praise-only', 'praise-only']);
    expect(run.delta.levels.island?.stars).toBeGreaterThanOrEqual(1);
    expect(firstCompletionBonus('island', run)(firstClear)).toEqual({ xp: 0, coins: 0 });
  });

  it('a mixed stage keeps the first-clear bonus', () => {
    const run = islandRun(['praise-only', 'full', 'praise-only']);
    expect(firstCompletionBonus('island', run)(firstClear)).toEqual({
      xp: 50,
      coins: 0,
      eCoins: 10,
    });
  });

  it('a stage without any policy keeps the first-clear bonus', () => {
    const run = islandRun([undefined, undefined]);
    expect(firstCompletionBonus('island', run)(firstClear)).toEqual({
      xp: 50,
      coins: 0,
      eCoins: 10,
    });
  });

  it('a stage played only with half items pays half the first-clear bonus', () => {
    const run = islandRun(['half', 'half', 'half']);
    expect(run.delta).toMatchObject({ xp: 15, eCoins: 6 });
    expect(firstCompletionBonus('island', run)(firstClear)).toEqual({
      xp: 25,
      coins: 0,
      eCoins: 5,
    });
  });

  it('half items beside praise-only letters still pay half the bonus', () => {
    const run = islandRun(['half', 'praise-only', 'half']);
    expect(firstCompletionBonus('island', run)(firstClear)).toEqual({
      xp: 25,
      coins: 0,
      eCoins: 5,
    });
  });

  it('a stage with one full item keeps the full first-clear bonus', () => {
    const run = islandRun(['half', 'full']);
    expect(firstCompletionBonus('island', run)(firstClear)).toEqual({
      xp: 50,
      coins: 0,
      eCoins: 10,
    });
  });
});
