import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { questionReward, tieredReward } from '../learning/scoring';
import { createQuizAnswerBatch, questCompleteDelta } from './quiz-answer-batch';
import {
  BRIDGE_SEGMENTS_PER_CORRECT,
  COMBO_SHOWN_FROM,
  CORRECT_ANSWER_REWARD,
  QUEST_COMPLETE_REWARD,
} from './quiz-rewards';

const original = readFileSync(
  new URL('../../recovered/formatted/game-app-section.js', import.meta.url),
  'utf8',
);

describe('frozen bridge rewards (validated: keep the original)', () => {
  it('equal the original answer handler fg() and the quest completion', () => {
    const answer = original.slice(original.indexOf('function fg('));
    const handler = answer.slice(0, answer.indexOf('\nfunction '));
    expect(handler).toContain(`(ie.xp += ${CORRECT_ANSWER_REWARD.xp})`);
    expect(handler).toContain(`(ie.coins += ${CORRECT_ANSWER_REWARD.coins})`);
    expect(handler).toContain(`ie.bridge + ${BRIDGE_SEGMENTS_PER_CORRECT})`);
    expect(handler).toContain(`ie.combo >= ${COMBO_SHOWN_FROM} ?`);
    expect(original).toContain(
      `((ie.questComplete = !0),\n            (ie.xp += ${QUEST_COMPLETE_REWARD.xp}),\n            (ie.coins += ${QUEST_COMPLETE_REWARD.coins}),`,
    );
  });

  // R285/R286: the bridge reward is tiered by wrong picks now — a hinted,
  // second-try correct answer pays HALF (+5 XP +2 coins), not the full
  // reward. Updated deliberately: the author's (VLM) decision of
  // 2026-12-02 replaces the old frozen rule ("sai rồi đúng vẫn đủ").
  // The batch still pays exactly the reward its caller passes (scoring.ts
  // not consulted); the caller (quiz-answer.ts) passes the tiered reward.
  it('a hinted, second-try correct answer pays half the reward', () => {
    let n = 0;
    const batch = createQuizAnswerBatch({
      profileId: 'p',
      sessionNo: 4,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => `b${++n}`,
    });
    const outcome = {
      factKey: 'mul:3x4',
      ms: 4000,
      correct: true,
      firstTry: false,
      usedHint: true,
      wrongAnswers: [13],
    };
    // The island scorer would pay 2 XP for this outcome (1 wrong + hint:
    // half of the hinted 5 XP); the bridge caller passes its own tiered
    // reward — half of its frozen full, hints notwithstanding (R286 table).
    expect(questionReward(outcome).xp).toBe(2);
    batch.recordQuestion(outcome, tieredReward(1, false, CORRECT_ANSWER_REWARD));
    batch.recordQuestion(
      { ...outcome, factKey: 'mul:2x5', correct: false, wrongAnswers: [9] },
      {
        xp: 0,
        coins: 0,
      },
    );
    batch.setLevelProgress('bridge', 2);
    expect(batch.size).toBe(2);
    const { delta, local } = batch.finish();
    expect(delta).toMatchObject({
      batchId: 'b1',
      profileId: 'p',
      xp: 5,
      coins: 2,
      levels: { bridge: { stars: 0, bestScore: 0, progress: 2 } },
    });
    expect(delta.facts['mul:3x4']).toMatchObject({ a: 2, c: 1 });
    expect(delta.facts['mul:2x5']).toMatchObject({ a: 1, c: 0, box: 1 });
    expect(local['mul:3x4']?.errs).toEqual([13]);
    expect(batch.pendingCounts()).toEqual({
      'mul:3x4': { attempts: 2, correct: 1 },
      'mul:2x5': { attempts: 1, correct: 0 },
    });
    // finish() is stable so a failed commit can be retried with the same batchId.
    expect(batch.finish().delta.batchId).toBe('b1');
  });

  it('the practice tier pays 5 / 2 / 0 coins and nothing for a reveal (R289)', () => {
    let n = 0;
    const batch = createQuizAnswerBatch({
      profileId: 'p',
      sessionNo: 4,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => `b${++n}`,
    });
    // The practice run pays from questionReward with a coins-only full — the
    // single entry point, so a revealed question is {0,0} even with no
    // misses at all (on 701a734 the run called tieredReward straight and
    // paid +5 into the batch for exactly this outcome).
    const coinsOnly = { xp: 0, coins: 5 };
    const outcomes = [
      {
        factKey: 'mul:3x4',
        ms: 4000,
        correct: true,
        firstTry: true,
        usedHint: false,
        wrongAnswers: [],
        missCount: 0,
      },
      {
        factKey: 'mul:3x5',
        ms: 5000,
        correct: true,
        firstTry: false,
        usedHint: false,
        wrongAnswers: [],
        missCount: 1,
      },
      {
        factKey: 'mul:3x6',
        ms: 6000,
        correct: true,
        firstTry: false,
        usedHint: false,
        wrongAnswers: [],
        missCount: 2,
      },
      {
        factKey: 'mul:3x7',
        ms: 9000,
        correct: false,
        firstTry: false,
        usedHint: true,
        wrongAnswers: [],
        missCount: 0,
      },
    ] as const;
    for (const o of outcomes) batch.recordQuestion(o, questionReward(o, coinsOnly));
    const { delta } = batch.finish();
    expect(delta.xp).toBe(0);
    expect(delta.coins).toBe(7);
  });

  it('splits English answers into eCoins and omits eCoins when none (S5)', () => {
    let n = 0;
    const batch = createQuizAnswerBatch({
      profileId: 'p',
      sessionNo: 4,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => `b${++n}`,
    });
    const math = {
      factKey: 'mul:3x4',
      ms: 4000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
    };
    const english = { ...math, factKey: 'sk:en-cat', coinKind: 'E' as const };
    batch.recordQuestion(math, { xp: 0, coins: 5 });
    batch.recordQuestion(english, { xp: 0, coins: 5 });
    const { delta } = batch.finish();
    expect(delta.coins).toBe(5);
    expect(delta.eCoins).toBe(5);
    // A math-only batch carries no eCoins at all (the recorder's value is replaced, not added).
    const batch2 = createQuizAnswerBatch({
      profileId: 'p',
      sessionNo: 4,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => 'b1',
    });
    batch2.recordQuestion(math, { xp: 0, coins: 5 });
    expect(batch2.finish().delta.eCoins).toBeUndefined();
  });

  it('quest completion pays +50 XP / +10 coins and completes the bridge level', () => {
    expect(questCompleteDelta('p', 'q1', 7)).toEqual({
      batchId: 'q1',
      profileId: 'p',
      clientTs: 7,
      v: 1,
      facts: {},
      levels: { bridge: { stars: 1, bestScore: 0, progress: BRIDGE_SEGMENTS } },
      xp: 50,
      coins: 10,
    });
  });
});
