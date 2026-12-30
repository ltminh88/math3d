// Listening for a syllable (stage 5, tier 1) written ahead of the real word table: the
// form takes its table as a parameter, so this hand table stands in for it. It holds the
// hard cases on purpose: two pictures called the same name, a word lying whole inside
// another, rhymes read the same in one region, and a word with no first sound.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { answerText } from '../ui/kit/step-answer-text';
import { listenWord } from './viet-listen-word';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';
import type { VietWord } from './words-types';

const w = (word: string, picture = '', alsoCalled = ''): VietWord => ({
  word,
  phrase: word,
  ...(picture ? { picture } : {}),
  ...(alsoCalled ? { alsoCalled: alsoCalled.split(' ') } : {}),
});

// bàn (an) and vàng (ang) read alike in the south; ăn/ăng/anh too; yên has no first
// sound; cá lies inside cá kho; the two fruit pictures share the name quả.
const TABLE: readonly VietWord[] = [
  w('bàn', '🪑'),
  w('vàng', '🟨'),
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
  w('kẹo', '🍬'),
  w('túi', '👜'),
];

describe('listenWord: hear a word, choose its syllable', () => {
  it('solves from the heard word alone, three vowel groups apart', () => {
    const heard = new Set<string>();
    for (let seed = 0; seed < 2000; seed++) {
      const item = listenWord(mulberry32(seed * 13 + 5), 5, 1, TABLE);
      expect(item.kind).toBe('listen-word');
      expect(item.needsVoice).toBe(true);
      expect(item.spoken).toBe(item.word);
      expect(item.word).not.toContain(' ');
      heard.add(item.word);
      expect(solve(item, TABLE)).toBe('listen-word');
      const step = item.steps[0];
      if (step?.kind === 'choice') expect(answerText(step, renderVietPrompt)).toBe(item.word);
    }
    expect(heard.size).toBeGreaterThanOrEqual(10);
  });
});
