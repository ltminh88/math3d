// The daily quiz feedback line follows how the child answered, not the coins
// paid: a first-try correct answer on a no-coins replay run is still praised
// as a first-try correct answer.
import { afterEach, describe, expect, it } from 'vitest';
import { setRunReplayTier } from '../learning/replay-pay';
import { questionReward } from '../learning/scoring';
import { dailyQuizFeedbackKey } from './daily-quiz-item';

const rewardFor = (wrongCount: number, usedHint = false) =>
  questionReward(
    {
      correct: true,
      firstTry: wrongCount === 0 && !usedHint,
      usedHint,
      wrongAnswers: Array.from({ length: wrongCount }, (_, i) => i + 1),
    },
    { xp: 0, coins: 5 },
  );

afterEach(() => setRunReplayTier('full'));

describe('daily quiz feedback on a no-coins run', () => {
  it('praises a first-try correct answer without the next-time line', () => {
    setRunReplayTier('none');
    expect(rewardFor(0).coins).toBe(0);
    expect(dailyQuizFeedbackKey(rewardFor(0).coins, 0)).toBe('correctNoCoins');
  });

  it('praises a second-try correct answer without the next-time line', () => {
    setRunReplayTier('none');
    expect(dailyQuizFeedbackKey(rewardFor(1).coins, 1)).toBe('correctNoCoins');
  });

  it('keeps the next-time line after two or more misses', () => {
    setRunReplayTier('none');
    expect(dailyQuizFeedbackKey(rewardFor(2).coins, 2)).toBe('correctNoReward');
  });

  it('shows the coins line when the run pays', () => {
    expect(dailyQuizFeedbackKey(rewardFor(0).coins, 0)).toBe('correctPaid');
    setRunReplayTier('half');
    expect(dailyQuizFeedbackKey(rewardFor(1).coins, 1)).toBe('correctPaid');
  });
});
