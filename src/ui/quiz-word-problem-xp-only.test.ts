import { afterEach, describe, expect, it } from 'vitest';
import { TABLES } from '../config/world-constants';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { buildWordProblemQuestion, WORD_PROBLEM_SKILLS } from '../quiz/quiz-word-problem-question';
import { wordProblemCorrect } from './quiz-word-problem-strings';

afterEach(() => setLanguage('vi'));

describe('wordProblemCorrect with XP but no coins', () => {
  it('keeps the correct praise and shows no coin amount, vi and en', () => {
    for (const skill of WORD_PROBLEM_SKILLS) {
      const q = buildWordProblemQuestion(skill, TABLES[0] ?? 2, {}, mulberry32(0));
      setLanguage('vi');
      const vi = wordProblemCorrect(q, '', { xp: 10, coins: 0 });
      expect(vi).toContain('✓ Chính xác!');
      expect(vi).toContain('+10 XP');
      expect(vi).not.toContain('+0');
      expect(vi).not.toContain('xu');
      expect(vi).not.toContain('Lần sau');
      setLanguage('en');
      const en = wordProblemCorrect(q, '', { xp: 10, coins: 0 });
      expect(en).toContain('✓ Correct!');
      expect(en).toContain('+10 XP');
      expect(en).not.toContain('+0');
      expect(en).not.toContain('coins');
      expect(en).not.toContain('Next time');
    }
  });
});
