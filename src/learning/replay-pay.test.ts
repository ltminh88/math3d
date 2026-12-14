import { afterEach, describe, expect, it } from 'vitest';
import {
  DAILY_PLAY_KEY,
  lessonPlayKey,
  levelPlayKey,
  playedOn,
  replayCoins,
  runReplayHalf,
  sanitizePlayedToday,
  setRunReplayHalf,
  withPlayed,
} from './replay-pay';
import { COINS_PER_CORRECT, questionReward } from './scoring';
import { createSessionRecorder, type QuestionOutcome } from './session-recorder';

const DAY = 20793;
const stage1 = levelPlayKey('field', 1);

const outcome = (o: Partial<QuestionOutcome> = {}): QuestionOutcome => ({
  factKey: 'mul:2x3',
  ms: 2000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
  ...o,
});

afterEach(() => setRunReplayHalf(false));

describe('played-today set', () => {
  it('nothing is played on a fresh profile', () => {
    expect(playedOn(undefined, DAY, stage1)).toBe(false);
  });

  it('a recorded play counts for the same key on the same day only', () => {
    const played = withPlayed(undefined, DAY, stage1);
    expect(playedOn(played, DAY, stage1)).toBe(true);
    expect(playedOn(played, DAY, levelPlayKey('field', 2))).toBe(false);
    expect(playedOn(played, DAY, levelPlayKey('island', 1))).toBe(false);
    expect(playedOn(played, DAY + 1, stage1)).toBe(false);
  });

  it('lesson and daily keys are their own keys', () => {
    const played = withPlayed(withPlayed(undefined, DAY, lessonPlayKey(3)), DAY, DAILY_PLAY_KEY);
    expect(playedOn(played, DAY, lessonPlayKey(3))).toBe(true);
    expect(playedOn(played, DAY, lessonPlayKey(4))).toBe(false);
    expect(playedOn(played, DAY, DAILY_PLAY_KEY)).toBe(true);
    expect(playedOn(played, DAY, stage1)).toBe(false);
  });

  it('a new day starts an empty set and a repeat key counts another play', () => {
    const yesterday = withPlayed(undefined, DAY - 1, stage1);
    expect(withPlayed(yesterday, DAY, lessonPlayKey(1))).toEqual({
      day: DAY,
      keys: [lessonPlayKey(1)],
    });
    const today = withPlayed(undefined, DAY, stage1);
    expect(withPlayed(today, DAY - 1, lessonPlayKey(1))).toEqual(today);
    const twice = withPlayed(withPlayed(undefined, DAY, stage1), DAY, stage1);
    expect(twice).toEqual({ day: DAY, keys: [stage1, stage1] });
  });

  it('a stored value is kept only when well formed', () => {
    expect(sanitizePlayedToday({ day: DAY, keys: [stage1] })).toEqual({ day: DAY, keys: [stage1] });
    expect(sanitizePlayedToday({ day: DAY, keys: [stage1, 7] })).toEqual({
      day: DAY,
      keys: [stage1],
    });
    expect(sanitizePlayedToday(undefined)).toBeUndefined();
    expect(sanitizePlayedToday('x')).toBeUndefined();
    expect(sanitizePlayedToday({ day: -1, keys: [] })).toBeUndefined();
    expect(sanitizePlayedToday({ day: 1.5, keys: [] })).toBeUndefined();
    expect(sanitizePlayedToday({ day: DAY })).toBeUndefined();
  });
});

describe('replay coins', () => {
  it('halves down but never below 1 for a paying answer', () => {
    expect(replayCoins(5)).toBe(2);
    expect(replayCoins(2)).toBe(1);
    expect(replayCoins(1)).toBe(1);
    expect(replayCoins(0)).toBe(0);
    expect(replayCoins(10)).toBe(5);
  });

  it('questionReward pays half coins on a replay run, XP unchanged', () => {
    setRunReplayHalf(true);
    expect(runReplayHalf()).toBe(true);
    expect(questionReward(outcome())).toEqual({ xp: 10, coins: 2 });
    expect(questionReward(outcome({ firstTry: false, missCount: 1 }))).toEqual({
      xp: 5,
      coins: 1,
    });
    expect(questionReward(outcome({ firstTry: false, missCount: 2 }))).toEqual({ xp: 0, coins: 0 });
    expect(questionReward(outcome({ correct: false }))).toEqual({ xp: 0, coins: 0 });
    expect(questionReward(outcome({ rewardPolicy: 'half' }))).toEqual({ xp: 5, coins: 1 });
    expect(questionReward(outcome({ rewardPolicy: 'praise-only' }))).toEqual({ xp: 0, coins: 0 });
    expect(questionReward(outcome(), { xp: 0, coins: COINS_PER_CORRECT })).toEqual({
      xp: 0,
      coins: 2,
    });
  });

  it('a first-play run pays as before', () => {
    expect(questionReward(outcome())).toEqual({ xp: 10, coins: 5 });
  });

  it('the recorder stores the halved coins of a replay run in both wallets', () => {
    setRunReplayHalf(true);
    const recorder = createSessionRecorder({
      profileId: 'p1',
      levelId: 'daily',
      sessionNo: 1,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => 'b1',
    });
    recorder.recordQuestion(outcome({ factKey: 'sk:en-word-1', coinKind: 'E' }));
    recorder.recordQuestion(outcome({ factKey: 'sk:en-word-2', coinKind: 'E' }));
    recorder.recordQuestion(outcome({ factKey: 'mul:2x4' }));
    const { delta } = recorder.finish();
    expect(delta.eCoins).toBe(4);
    expect(delta.coins).toBe(2);
    expect(delta.xp).toBe(30);
  });
});
