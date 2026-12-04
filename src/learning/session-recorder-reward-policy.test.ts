import { describe, expect, it } from 'vitest';
import { createLevelRunTally } from '../levels/shared/level-run-tally';
import { createSessionRecorder, type QuestionOutcome } from './session-recorder';

const recorder = () => {
  let t = 1000;
  return createSessionRecorder({
    profileId: 'p1',
    levelId: 'island',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => (t += 10),
    newId: () => 'batch-1',
    coinKind: 'E',
  });
};

const clean = (factKey: string, o: Partial<QuestionOutcome> = {}): QuestionOutcome => ({
  factKey,
  ms: 2000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
  ...o,
});

describe('reward policy through the recorder and the level tally', () => {
  it('a praise-only round pays nothing but records the same learning as a full one', () => {
    const full = recorder();
    full.recordQuestion(clean('sk:en-trace-a'));
    const praise = recorder();
    praise.recordQuestion(clean('sk:en-trace-a', { rewardPolicy: 'praise-only' }));
    const paid = full.finish();
    const unpaid = praise.finish();
    expect(paid.delta).toMatchObject({ xp: 10, eCoins: 5 });
    expect(unpaid.delta.xp).toBe(0);
    expect(unpaid.delta.coins).toBe(0);
    expect(unpaid.delta.eCoins).toBeUndefined();
    expect(unpaid.delta.facts).toEqual(paid.delta.facts);
    expect(unpaid.local).toEqual(paid.local);
    expect(unpaid.delta.levels.island?.stars).toBe(paid.delta.levels.island?.stars);
  });

  it('the celebration tally and the batch agree on a mixed run', () => {
    const run = recorder();
    const tally = createLevelRunTally();
    const outcomes = [
      clean('sk:en-word-1'),
      clean('sk:en-letter-1', { rewardPolicy: 'praise-only' }),
      clean('sk:en-word-2', { firstTry: false, missCount: 1 }),
      clean('sk:en-trace-a', { rewardPolicy: 'praise-only', firstTry: false, missCount: 1 }),
    ];
    for (const o of outcomes) {
      run.recordQuestion(o);
      tally.add(o);
    }
    const { delta } = run.finish();
    expect(tally.earned()).toEqual({ xp: 15, coins: 7 });
    expect({ xp: delta.xp, coins: delta.eCoins }).toEqual(tally.earned());
  });

  it('the celebration tally and the batch agree on a half run', () => {
    const run = recorder();
    const tally = createLevelRunTally();
    const outcomes = [
      clean('sk:en-word-1', { rewardPolicy: 'half' }),
      clean('sk:en-word-2', { rewardPolicy: 'half', firstTry: false, missCount: 1 }),
      clean('sk:en-letter-1', { rewardPolicy: 'praise-only' }),
    ];
    for (const o of outcomes) {
      run.recordQuestion(o);
      tally.add(o);
    }
    const result = run.finish();
    expect(tally.earned()).toEqual({ xp: 7, coins: 3 });
    expect({ xp: result.delta.xp, coins: result.delta.eCoins }).toEqual(tally.earned());
    expect(result.bonusPolicy).toBe('half');
  });
});
