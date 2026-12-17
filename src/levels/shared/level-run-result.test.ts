import { describe, expect, it, vi } from 'vitest';
import { mulKey } from '../../learning/fact-key';
import { createSessionRecorder } from '../../learning/session-recorder';
import type { GameStore } from '../../store/game-store-api';
import {
  firstCompletionBonus,
  isEnglishLevelId,
  LEVEL_COMPLETE_BONUS,
  levelRunToCommit,
} from './level-run-result';

const recorder = () =>
  createSessionRecorder({
    profileId: 'p1',
    levelId: 'field',
    sessionNo: 4,
    getStat: () => undefined,
    now: () => 1_700_000_000_000,
    newId: () => 'batch-1',
  });

const answer = (correct = true, usedHint = false) => ({
  factKey: mulKey(3, 4),
  ms: 2000,
  correct,
  firstTry: true,
  usedHint,
  wrongAnswers: [],
});

describe('level run result', () => {
  it('a completed run gets scoring rewards and stars (the bonus is decided at commit time)', () => {
    const r = recorder();
    r.recordQuestion(answer());
    r.recordQuestion(answer(true, true));
    const run = levelRunToCommit(r, { completed: true });
    expect(run?.delta.levels).toEqual({ field: { stars: 1, bestScore: 15 } });
    // scoring.ts: 10 first try + 5 with hint, 5 coins per correct.
    expect(run?.delta.xp).toBe(15);
    expect(run?.delta.coins).toBe(10);
  });

  it('the one-time bonus goes to a completed run only while the store has no completion', () => {
    const r = recorder();
    r.recordQuestion(answer());
    const run = levelRunToCommit(r, { completed: true });
    if (!run) throw new Error('expected a run');
    const storeWith = (completedAt: number) =>
      ({
        getSnapshot: () => ({ levelProgress: { field: { completedAt } } }),
      }) as unknown as GameStore;
    const bonus = firstCompletionBonus('field', run);
    expect(bonus(storeWith(0))).toEqual({ xp: 50, coins: 10 });
    expect(bonus(storeWith(1_700_000_000_000))).toEqual({ xp: 0, coins: 0 });
    expect(LEVEL_COMPLETE_BONUS).toEqual({ xp: 50, coins: 10 });
    // A run that did not complete this level (no stars for it) never earns its bonus.
    expect(firstCompletionBonus('forest', run)(storeWith(0))).toEqual({ xp: 0, coins: 0 });
  });

  it('an English island first clear pays its bonus in E, not T (S5)', () => {
    const r = createSessionRecorder({
      profileId: 'p1',
      levelId: 'island',
      sessionNo: 4,
      getStat: () => undefined,
      now: () => 1_700_000_000_000,
      newId: () => 'batch-1',
      coinKind: 'E',
    });
    r.recordQuestion(answer());
    const run = levelRunToCommit(r, { completed: true });
    if (!run) throw new Error('expected a run');
    expect(run.delta.eCoins).toBe(5);
    expect(run.delta.coins).toBe(0);
    const storeWith = (completedAt: number) =>
      ({
        getSnapshot: () => ({ levelProgress: { island: { completedAt } } }),
      }) as unknown as GameStore;
    expect(firstCompletionBonus('island', run)(storeWith(0))).toEqual({
      xp: 50,
      coins: 0,
      eCoins: 10,
    });
    expect(firstCompletionBonus('island', run)(storeWith(1_700_000_000_000))).toEqual({
      xp: 0,
      coins: 0,
    });
    // A math level still pays its bonus in T.
    expect(firstCompletionBonus('field', run)(storeWith(0))).toEqual({ xp: 0, coins: 0 });
  });

  it('a stage 2+ replay pays no first-completion bonus and claims none of the level’s stars', () => {
    const replay = createSessionRecorder({
      profileId: 'p1',
      levelId: 'field',
      sessionNo: 5,
      stage: 2,
      getStat: () => undefined,
      now: () => 1_700_000_000_000,
      newId: () => 'batch-2',
    });
    replay.recordQuestion(answer());
    replay.recordQuestion(answer());
    const run = levelRunToCommit(replay, { completed: true });
    if (!run) throw new Error('expected a run');
    // A later stage records only its own slot: the level's stars (stage 1's) stay untouched,
    // so the store's per-slot max merge keeps the highest stars earned.
    expect(run.delta.levels.field?.stars).toBe(0);
    expect(run.delta.levels.field?.stageStars?.[0]).toBe(0);
    expect(run.delta.levels.field?.stageStars?.[1]).toBeGreaterThanOrEqual(1);
    // ...and the one-time bonus stays unpaid on an already-completed level.
    const storeWith = (completedAt: number) =>
      ({
        getSnapshot: () => ({ levelProgress: { field: { completedAt } } }),
      }) as unknown as GameStore;
    expect(firstCompletionBonus('field', run)(storeWith(1_700_000_000_000))).toEqual({
      xp: 0,
      coins: 0,
    });
  });

  it('an abandoned run keeps its answers but marks no level progress', () => {
    const r = recorder();
    r.recordQuestion(answer(false));
    const run = levelRunToCommit(r, { completed: false });
    expect(run?.delta.levels).toEqual({});
    expect(run?.delta.xp).toBe(0);
    expect(Object.keys(run?.delta.facts ?? {})).toEqual(['mul:3x4']);
  });

  it('leaving before any answer commits nothing', () => {
    expect(levelRunToCommit(recorder(), { completed: false })).toBe(undefined);
  });

  it('a "completed" run without any recorded round is committed as abandoned', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(levelRunToCommit(recorder(), { completed: true })).toBe(undefined);
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });
});

describe('isEnglishLevelId', () => {
  it('pays E coins for every English book level, never a math level', () => {
    for (const id of ['island', 'look', 'look-wb']) expect(isEnglishLevelId(id), id).toBe(true);
    for (const id of ['field', 'bridge', 'cave']) expect(isEnglishLevelId(id), id).toBe(false);
  });
});

describe('first-completion bonus when a later stage is earned first', () => {
  it('pays no bonus for stage 2, however often it is replayed, until stage 1 completes', () => {
    const stageRun = (stage: number) => {
      const r = createSessionRecorder({
        profileId: 'p1',
        levelId: 'look-wb',
        sessionNo: 4,
        getStat: () => undefined,
        now: () => 1_700_000_000_000,
        newId: () => `batch-${stage}`,
        coinKind: 'E',
        stage,
      });
      r.recordQuestion(answer());
      const run = levelRunToCommit(r, { completed: true });
      if (!run) throw new Error('expected a run');
      return run;
    };
    const storeWith = (completedAt: number) =>
      ({
        getSnapshot: () => ({ levelProgress: { 'look-wb': { completedAt } } }),
      }) as unknown as GameStore;
    // Stage 2 first (stage 1 still locked): no completion time is set, so no bonus,
    // and replaying stage 2 cannot pay it either.
    expect(firstCompletionBonus('look-wb', stageRun(2))(storeWith(0))).toEqual({
      xp: 0,
      coins: 0,
    });
    expect(firstCompletionBonus('look-wb', stageRun(2))(storeWith(0))).toEqual({
      xp: 0,
      coins: 0,
    });
    // Stage 1 completing later pays the one-time bonus once, in E coins.
    expect(firstCompletionBonus('look-wb', stageRun(1))(storeWith(0))).toEqual({
      xp: 50,
      coins: 0,
      eCoins: 10,
    });
    expect(firstCompletionBonus('look-wb', stageRun(1))(storeWith(1_700_000_000_000))).toEqual({
      xp: 0,
      coins: 0,
    });
  });
});
