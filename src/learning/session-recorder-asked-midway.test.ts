// A run cut short by the device is written later from what it had recorded so far, so the recorder
// is asked for its result while the run still goes on, and again when it ends.
import { describe, expect, it } from 'vitest';
import type { QuestionOutcome } from './session-recorder';
import { createSessionRecorder } from './session-recorder';

const answer = (factKey: string): QuestionOutcome => ({
  factKey,
  ms: 1200,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
});

function recorder() {
  let n = 0;
  return createSessionRecorder({
    profileId: 'p1',
    levelId: 'garden',
    sessionNo: 3,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => `run-${++n}`,
  });
}

describe('a run asked for its result before it is over', () => {
  it('is the same run each time, so the store writes it once', () => {
    const run = recorder();
    run.recordQuestion(answer('mul:2x3'));
    const midway = run.finish(false);
    run.recordQuestion(answer('mul:2x4'));
    expect(run.finish(true).delta.batchId).toBe(midway.delta.batchId);
  });

  it('gives what stands so far, without the stage, and goes on recording', () => {
    const run = recorder();
    run.recordQuestion(answer('mul:2x3'));
    const midway = structuredClone(run.finish(false));
    run.recordQuestion(answer('mul:2x4'));
    const whole = run.finish(true);
    expect(Object.keys(midway.delta.facts)).toEqual(['mul:2x3']);
    expect(midway.delta.levels).toEqual({});
    expect(Object.keys(whole.delta.facts)).toEqual(['mul:2x3', 'mul:2x4']);
    expect(whole.delta.levels.garden?.stars).toBe(3);
    expect(whole.delta.xp).toBe(2 * midway.delta.xp);
    expect(whole.delta.coins).toBe(2 * midway.delta.coins);
  });
});
