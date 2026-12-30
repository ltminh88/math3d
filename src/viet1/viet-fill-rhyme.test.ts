// Fill the missing rhyme (stages 5 and 8, tiers 2–3) ahead of the real word table: the
// form takes its table as a parameter. The hand table holds the hard cases: two pictures
// called the same name, a word inside another, rhymes read alike in one region, and a
// word with no first sound, which this form must never ask.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { answerText } from '../ui/kit/step-answer-text';
import { fillRhyme } from './viet-fill-rhyme';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';
import type { VietWord } from './words-types';

const w = (word: string, picture = '', alsoCalled = ''): VietWord => ({
  word,
  phrase: word,
  ...(picture ? { picture } : {}),
  ...(alsoCalled ? { alsoCalled: alsoCalled.split(' ') } : {}),
});

const TABLE: readonly VietWord[] = [
  w('bàn', '🪑'),
  w('cơm', '🍚'),
  w('chim', '🐦'),
  w('đèn', '💡'),
  w('cam', '🍊', 'quả'),
  w('táo', '🍎', 'quả'),
  w('yên', '🕊️'),
  w('cá', '🐟'),
  w('cá kho', '🍲'),
  w('nấm', '🍄'),
  w('sân', '🏟️'),
  w('gân', '💪'),
  w('mưa', '🌧️'),
  w('bánh', '🍰'),
  w('sách', '📖'),
  w('bóng', '⚽'),
  w('trứng', '🥚'),
  w('kính', '👓'),
];

describe('fillRhyme: picture, first sound, choose the rhyme with its tone', () => {
  it.each([
    [5, 2],
    [5, 3],
    [8, 2],
    [8, 3],
  ] as const)('stage %i tier %i solves from picture and blank', (stage, tier) => {
    const asked = new Set<string>();
    for (let seed = 0; seed < 2000; seed++) {
      const item = fillRhyme(mulberry32(seed * 19 + stage), stage, tier, TABLE);
      expect(item.kind).toBe('fill-rhyme');
      expect(item.word).not.toContain(' ');
      asked.add(item.word);
      expect(solve(item, TABLE)).toBe('fill-rhyme');
      const step = item.steps[0];
      if (step?.kind === 'choice') expect(answerText(step, renderVietPrompt)).toBe(item.word);
    }
    expect(asked.size).toBeGreaterThanOrEqual(8);
  });
});
