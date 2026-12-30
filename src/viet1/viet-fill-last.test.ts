// Fill the missing last syllable on a hand-written table: two-syllable pictured words,
// several ending in c, t or p, one picture with another name, one word inside another.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { fillLast } from './viet-fill-last';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';
import type { VietWord } from './words-types';

const w = (word: string, picture: string, alsoCalled?: string[]): VietWord => ({
  word,
  phrase: word,
  picture,
  ...(alsoCalled ? { alsoCalled } : {}),
});

const TABLE: readonly VietWord[] = [
  w('xe đạp', '🚲'),
  w('bánh tét', '🍙'),
  w('cá chép', '🐟', ['cá']),
  w('bút chì', '✏️'),
  w('máy bay', '✈️'),
  w('quả táo', '🍎'),
  w('con mèo', '🐱'),
  w('hoa sen', '🪷'),
  w('bàn học', '🪑'),
  w('cặp sách', '🎒'),
  w('đôi dép', '🩴'),
  w('chiếc mũ', '🧢'),
  w('gà trống', '🐓'),
  w('bóng đá', '⚽'),
];
const RHYMES = [
  'ap',
  'et',
  'ep',
  'i',
  'ay',
  'ao',
  'eo',
  'en',
  'oc',
  'ach',
  'u',
  'ong',
  'a',
  'at',
  'ac',
];

describe('fillLast: picture, first syllable, choose the last syllable', () => {
  it('solves from picture and blank, most targets end in c, t or p', () => {
    let endsCtp = 0;
    for (let seed = 0; seed < 2000; seed++) {
      const item = fillLast(mulberry32(seed * 17 + 7), 7, 2, TABLE, RHYMES);
      expect(solve(item, TABLE)).toBe('fill-last');
      const step = item.steps[0];
      expect(step?.kind).toBe('choice');
      if (step?.kind !== 'choice') continue;
      expect(step.options).toHaveLength(3);
      const right = step.options.find((option) => option.correct);
      const last = renderVietPrompt(right?.label as never);
      if ('ctp'.includes(last.slice(-1))) endsCtp++;
      // The blank in the story is the first syllable plus the gap.
      expect(renderVietPrompt(item.story)).toContain(`${item.word.split(' ')[0]} _`);
    }
    expect(endsCtp).toBeGreaterThan(1000);
  });
});
