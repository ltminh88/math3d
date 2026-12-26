// The answers of a practice run are kept on the device while it is played: the batch says what it
// holds so far without closing, and it is the same batch when it is written at the end.
import { describe, expect, it } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import { createQuizAnswerBatch } from './quiz-answer-batch';

const answer = (factKey: string): QuestionOutcome => ({
  factKey,
  ms: 1200,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
});

function batch() {
  let n = 0;
  return createQuizAnswerBatch({
    profileId: 'p1',
    sessionNo: 3,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => `batch-${++n}`,
  });
}

describe('a batch asked for its answers before it is finished', () => {
  it('tells what it holds and takes more answers', () => {
    const answers = batch();
    answers.recordQuestion(answer('mul:2x3'), { xp: 0, coins: 5 });
    const midway = structuredClone(answers.soFar());
    answers.recordQuestion({ ...answer('sk:en-x'), coinKind: 'E' }, { xp: 0, coins: 2 });
    answers.setLevelProgress('bridge', 4);
    const whole = answers.finish();
    expect(midway.delta).toMatchObject({ xp: 0, coins: 5, levels: {} });
    expect(midway.delta.eCoins).toBeUndefined();
    expect(whole.delta).toMatchObject({ xp: 0, coins: 5, eCoins: 2 });
    expect(whole.delta.levels.bridge).toEqual({ stars: 0, bestScore: 0, progress: 4 });
    expect(whole.delta.batchId).toBe(midway.delta.batchId);
  });

  it('is the finished batch once it is finished', () => {
    const answers = batch();
    answers.recordQuestion(answer('mul:2x3'), { xp: 0, coins: 5 });
    const whole = answers.finish();
    expect(answers.soFar()).toBe(whole);
  });
});
