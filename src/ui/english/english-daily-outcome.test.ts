import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishItemKind, EnglishSkillId } from '../../english/english-types';
import { COINS_PER_CORRECT, questionReward } from '../../learning/scoring';
import type { LearnerKind } from '../../store/save-schema';
import { englishBookOfSkill, englishDailyOutcome } from './english-daily-outcome';

const answer = (skillId: string, kind: EnglishItemKind, learner: LearnerKind) =>
  englishDailyOutcome({
    skillId: skillId as EnglishSkillId,
    kind,
    learner,
    ms: 1500,
    correct: true,
    firstTry: true,
    usedHint: false,
    wrongAnswers: [],
    missCount: 0,
  });

const coinsPaid = (skillId: string, kind: EnglishItemKind, learner: LearnerKind) =>
  questionReward(answer(skillId, kind, learner), { xp: 0, coins: COINS_PER_CORRECT }).coins;

describe('englishBookOfSkill', () => {
  it('finds the book that lists the skill', () => {
    expect(englishBookOfSkill('en-look-u1-words' as EnglishSkillId)).toBe('look');
    expect(englishBookOfSkill('en-look-trace' as EnglishSkillId)).toBe('look');
    expect(englishBookOfSkill('en-words-a-d' as EnglishSkillId)).toBe('cec');
    expect(englishBookOfSkill('en-topic-animals' as EnglishSkillId)).toBe('cec');
    expect(englishBookOfSkill('en-trace-lower' as EnglishSkillId)).toBe('cec');
  });

  it('a LOOK workbook skill belongs to look-wb, never to CEC', () => {
    expect(englishBookOfSkill('en-lwb-true-false')).toBe('look-wb');
  });

  it('daily practice never takes the extra book: its skills stay LOOK or workbook', () => {
    for (const skillId of ENGLISH_BOOKS['look-ex'].skillIds)
      expect(englishBookOfSkill(skillId), skillId).not.toBe('look-ex');
  });
});

describe('englishDailyOutcome stamps the reward policy by book', () => {
  it('grade3 on a CEC word item: half (+2 E coins)', () => {
    expect(answer('en-words-a-d', 'match-pairs', 'grade3').rewardPolicy).toBe('half');
    expect(coinsPaid('en-words-a-d', 'listen-pick-picture', 'grade3')).toBe(2);
  });

  it('grade3 on a LOOK word item: full (+5 E coins)', () => {
    expect(answer('en-look-u1-words', 'match-pairs', 'grade3').rewardPolicy).toBe('full');
    expect(coinsPaid('en-look-u1-words', 'match-pairs', 'grade3')).toBe(5);
  });

  it('grade3 on a LOOK workbook item: full (+5 E coins), not the CEC half', () => {
    expect(answer('en-lwb-true-false', 'true-false', 'grade3').rewardPolicy).toBe('full');
    expect(coinsPaid('en-lwb-true-false', 'true-false', 'grade3')).toBe(5);
  });

  it('grade3 letters stay praise-only in both books', () => {
    expect(answer('en-trace-lower', 'trace-letter', 'grade3').rewardPolicy).toBe('praise-only');
    expect(answer('en-look-trace', 'trace-letter', 'grade3').rewardPolicy).toBe('praise-only');
  });

  it('grade1 on a CEC word item: full', () => {
    expect(answer('en-words-a-d', 'match-pairs', 'grade1').rewardPolicy).toBe('full');
  });

  it('pays in the English wallet', () => {
    expect(answer('en-words-a-d', 'match-pairs', 'grade3')).toMatchObject({
      factKey: 'sk:en-words-a-d',
      coinKind: 'E',
    });
  });
});
