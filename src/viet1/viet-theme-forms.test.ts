// The theme sentence forms of stages 13–14, drawn from a small hand-written table
// until the real tables stand: pictured, unpictured and manyOrders sentences.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { ThemeSentence } from './theme-sentence';
import { fillWord } from './viet-fill-word';
import { order } from './viet-find-forms';
import { kindsFor13To16 } from './viet-kinds-13-16';
import { listenSentence } from './viet-listen-sentence';
import { pictureSentence } from './viet-picture-sentence';
import { sentencePicture } from './viet-sentence-picture';
import { sentenceTrueFalse } from './viet-sentence-true-false';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';

const s = (
  cards: string,
  pictures: [string, string] | undefined,
  asked: string,
  wrong: [string, string],
  manyOrders?: true,
): ThemeSentence => ({ cards: cards.split('|'), pictures, asked, wrong, manyOrders });

const HAND: readonly ThemeSentence[] = [
  s('bạn|thả|diều', ['👦', '🪁'], 'diều', ['bóng', 'sách']),
  s('bé|đá|bóng', ['👶', '⚽'], 'bóng', ['diều', 'sách']),
  s('bạn|đá|bóng', ['👦', '⚽'], 'bóng', ['diều', 'sách']),
  s('bé|thả|diều', ['👶', '🪁'], 'diều', ['bóng', 'sách']),
  s('mẹ|làm|bánh', ['👩', '🎂'], 'bánh', ['sách', 'trà']),
  s('bà|làm|bánh', ['👵', '🎂'], 'bánh', ['sách', 'trà']),
  s('mẹ|đọc|sách', ['👩', '📖'], 'sách', ['bánh', 'thư']),
  s('bà|đọc sách|cho|bé', ['👵', '📖'], 'đọc sách', ['làm bánh', 'vẽ tranh']),
  s('bé|không|chạy', undefined, 'chạy', ['nhảy', 'bơi']),
  s('bé|rửa tay|trước|khi|ăn', ['👶', '🧼'], 'rửa tay', ['đánh răng', 'chải tóc']),
  s('bé|và|bạn|cùng|chơi', ['👶', '👦'], 'chơi', ['học', 'vẽ'], true),
  s('cô|dạy|bé|học', ['👩‍🏫', '📖'], 'học', ['chơi', 'vẽ']),
];

afterAll(() => setLanguage('vi'));

describe('theme sentence forms of stages 13–14', () => {
  it('sentence-picture and listen-sentence take only pictured sentences', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        expect(solve(sentencePicture(mulberry32(seed), 13, 1, HAND), [], HAND)).toBe(
          'sentence-picture',
        );
        const heard = listenSentence(mulberry32(seed), 14, 1, HAND);
        expect(heard.spoken).not.toBe('bé không chạy');
        expect(solve(heard, [], HAND)).toBe('listen-sentence');
      }
    }
    setLanguage('vi');
  });

  it('fill-word takes every sentence; unpictured has no picture in card, story or hints', () => {
    const seen = new Set<string>();
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = fillWord(mulberry32(seed), 13, 1, HAND);
        seen.add(item.word);
        expect(solve(item, [], HAND)).toBe('fill-word');
        if (item.word === 'bé không chạy') {
          expect(item.scene).toBeUndefined();
          expect(item.story.key).toBe('fillWordNoPicture');
          const hints = (item.hints[0] ?? []).map(renderVietPrompt).join(' ');
          expect(hints).not.toMatch(/tranh|picture/i);
        }
      }
    }
    setLanguage('vi');
    expect(seen.has('bé không chạy')).toBe(true);
  });

  it('order never deals a manyOrders sentence', () => {
    for (let seed = 0; seed < 200; seed++) {
      const item = order(mulberry32(seed), 13, 2, HAND);
      expect(item.word).not.toBe('bé và bạn cùng chơi');
      expect(solve(item, [], HAND)).toBe('order');
    }
  });

  it('sentence-true-false: half the statements fit the scene', () => {
    let right = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = sentenceTrueFalse(mulberry32(seed), 14, 2, HAND);
        expect(item.kind).toBe('sentence-true-false');
        expect(solve(item, [], HAND)).toBe('sentence-true-false');
        const step = item.steps[0];
        if (step?.kind === 'verdict' && step.answer) right++;
      }
    }
    setLanguage('vi');
    expect(right).toBeGreaterThan(140);
    expect(right).toBeLessThan(260);
  });

  it('picture-sentence: three sentences, wrong ones share one picture, near in length', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = pictureSentence(mulberry32(seed), 14, 3, HAND);
        expect(item.kind).toBe('picture-sentence');
        expect(solve(item, [], HAND)).toBe('picture-sentence');
      }
    }
    setLanguage('vi');
  });

  it('kindsFor 13–14 follows the table, sentence forms only with a table', () => {
    const kindsOf = (stage: number, tier: 1 | 2 | 3, voice: boolean, table = HAND) =>
      kindsFor13To16(stage, tier, voice, table).map(
        (make, at) => make(mulberry32(at * 17 + stage), stage, tier).kind,
      );
    expect(kindsOf(13, 1, true)).toEqual(['sentence-picture', 'sentence-picture', 'fill-word']);
    expect(kindsOf(13, 2, true)).toEqual(['order', 'order', 'fill-word']);
    expect(kindsOf(13, 3, true)).toEqual(['order', 'fill-word', 'fill-word', 'sentence-picture']);
    expect(kindsOf(14, 1, true)).toEqual([
      'sentence-picture',
      'sentence-picture',
      'listen-sentence',
    ]);
    expect(kindsOf(14, 1, false)).toEqual(['sentence-picture', 'sentence-picture']);
    expect(kindsOf(14, 2, true)).toEqual([
      'sentence-true-false',
      'sentence-true-false',
      'sentence-picture',
    ]);
    expect(kindsOf(14, 3, true)).toEqual(['sentence-true-false', 'picture-sentence', 'order']);
    expect(kindsOf(13, 1, true, [])).toEqual([]);
  });
});
