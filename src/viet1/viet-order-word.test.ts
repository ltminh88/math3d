// Order a two-syllable word with spare cards (stage 6, tiers 2–3) ahead of the real
// word table. The hand table holds the hard cases: a word whose reverse is also a word
// for a picture, a two-picture drawing, a word inside another, two pictures sharing a
// name, and a word with no first sound.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { answerText } from '../ui/kit/step-answer-text';
import { orderWord } from './viet-order-word';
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
  w('bàn chân', '🦶'),
  w('mèo con', '🐱'),
  w('gà con', '🐤'),
  w('con gà', '🐔'),
  w('hồ cá', '🏞️🐟'),
  w('cá', '🐟'),
  w('cam', '🍊', 'quả'),
  w('táo', '🍎', 'quả'),
  w('xe đạp', '🚲'),
  w('máy bay', '✈️'),
  w('bay', '🕊️'),
  w('yên', '🕊️'),
  w('bánh mì', '🥖'),
  w('sữa chua', '🍦', 'sữa'),
  w('cà chua', '🍅', 'cà quả'),
  w('hoa hồng', '🌹'),
  w('mặt trời', '☀️'),
  w('cầu vồng', '🌈'),
];

describe('orderWord: put the two syllables in order, spares stay in the bank', () => {
  it.each([
    [2, 3],
    [3, 4],
  ] as const)('tier %i deals %i cards for two slots', (tier, cards) => {
    const asked = new Set<string>();
    for (let seed = 0; seed < 2000; seed++) {
      const item = orderWord(mulberry32(seed * 23 + tier), 6, tier, TABLE);
      expect(item.kind).toBe('order-word');
      asked.add(item.word);
      expect(solve(item, TABLE)).toBe('order-word');
      const step = item.steps[0];
      if (step?.kind === 'order') {
        expect(step.tiles).toHaveLength(cards);
        expect(step.answer).toHaveLength(2);
        expect(answerText(step, renderVietPrompt)).toBe(item.word);
      }
    }
    expect(asked.size).toBeGreaterThanOrEqual(8);
    expect(asked.has('gà con')).toBe(false);
    expect(asked.has('con gà')).toBe(false);
    expect(asked.has('hồ cá')).toBe(false);
  });
});
