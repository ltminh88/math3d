// Fix the wrong final sound on a hand-written table of pictured words ending in c, t or p.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { fixFinal } from './viet-fix-final';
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
  w('bàn học', '🪑'),
  w('cặp sách', '🎒'),
  w('đôi dép', '🩴'),
  w('quả mít', '🍈'),
  w('con vịt', '🦆'),
  w('chiếc cốc', '🥛'),
  w('bút mực', '🖊️'),
  w('hộp sữa', '🥛'),
  w('tấm thiệp', '💌'),
  w('con mèo', '🐱'),
  w('hoa sen', '🪷'),
];

describe('fixFinal: choose the word written right', () => {
  it('solves from the picture, wrong buttons err in final sound or tone', () => {
    for (let seed = 0; seed < 2000; seed++) {
      const item = fixFinal(mulberry32(seed * 19 + 7), 7, 3, TABLE);
      expect(solve(item, TABLE)).toBe('fix-final');
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      const texts = step.options.map((option) => renderVietPrompt(option.label));
      const right = texts[step.options.findIndex((option) => option.correct)] as string;
      expect('ctp'.includes(right.slice(-1))).toBe(true);
      for (const text of texts) expect(text.split(' ')).toHaveLength(right.split(' ').length);
    }
  });
});
