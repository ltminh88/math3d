// The theme sentence forms of stages 13–14, drawn from a small hand-written table
// until the real tables stand: pictured, unpictured and manyOrders sentences.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { DeedSentence, ThemeSentence } from './theme-sentence';
import { deedTrueFalse } from './viet-deed-true-false';
import { fillWord } from './viet-fill-word';
import { order } from './viet-find-forms';
import { kindsFor13To16 } from './viet-kinds-13-16';
import { listenSentence } from './viet-listen-sentence';
import { matchHalves } from './viet-match-halves';
import { pictureSentence } from './viet-picture-sentence';
import { rightDeed } from './viet-right-deed';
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

const t15 = (
  cards: string,
  pictures: [string, string],
  asked: string,
  wrong: [string, string],
  alsoTakes?: string[],
): ThemeSentence => ({ cards: cards.split('|'), pictures, asked, wrong, cut: 2, alsoTakes });

const HAND15: readonly ThemeSentence[] = [
  t15('bé|đọc|sách|ở|lớp', ['👶', '📖'], 'sách', ['bài', 'tranh'], ['bài ở lớp']),
  t15('bạn|làm|bài|ở|lớp', ['👦', '📝'], 'bài', ['sách', 'tranh'], ['sách ở lớp']),
  t15('cô|kể|chuyện|cho|bé', ['👩‍🏫', '📖'], 'chuyện', ['bài', 'tranh'], ['vở cho bé']),
  t15('bé|vẽ|tranh|trên|bảng', ['👶', '🎨'], 'tranh', ['sách', 'bài']),
  t15('bạn|hát|bài hát|hay', ['👦', '🎵'], 'bài hát', ['bài thơ', 'truyện']),
  t15('cô|mở|cửa sổ|lớp', ['👩‍🏫', '🪟'], 'cửa sổ', ['cửa ra vào', 'bảng']),
  t15('bé|xếp|sách|vào|cặp', ['👶', '🎒'], 'sách', ['vở', 'bút']),
  t15('bạn|mượn|bút chì|đỏ', ['👦', '✏️'], 'bút chì', ['thước', 'tẩy']),
  t15('bé|ngồi|cạnh|bạn|thân', ['👶', '👦'], 'bạn', ['cô', 'mẹ']),
  t15('cô|phát|vở|cho|bé', ['👩‍🏫', '📓'], 'vở', ['sách', 'bút'], ['chuyện cho bé']),
  t15('bé|tưới|cây|ở|sân', ['👶', '🌱'], 'cây', ['hoa', 'cỏ'], ['bóng ở sân']),
  t15('bạn|chơi|bóng|ở|sân', ['👦', '⚽'], 'bóng', ['cầu', 'diều'], ['cây ở sân']),
];

const deed = (
  cards: string,
  pictures: [string, string],
  good: boolean,
  about: string,
): DeedSentence => ({ cards: cards.split('|'), pictures, good, about });

const DEEDS: readonly DeedSentence[] = [
  deed('không|nghịch|dao', ['👶', '🔪'], true, 'dao'),
  deed('nghịch|dao', ['👦', '🔪'], false, 'dao'),
  deed('rửa tay|trước|khi|ăn', ['👦', '🧼'], true, 'tay'),
  deed('không|rửa tay|trước|khi|ăn', ['👧', '🧼'], false, 'tay'),
  deed('không|chạy|ngoài|đường', ['👧', '🛣️'], true, 'đường'),
  deed('chạy|ngoài|đường', ['👶', '🛣️'], false, 'đường'),
  deed('đội|mũ|khi|đi|xe', ['👶', '🪖'], true, 'mũ'),
  deed('không|đội|mũ|khi|đi|xe', ['👦', '🪖'], false, 'mũ'),
  deed('xếp|đồ chơi|gọn', ['👦', '🧸'], true, 'đồ chơi'),
  deed('vứt|đồ chơi|lung tung', ['👧', '🧸'], false, 'đồ chơi'),
  deed('không|đánh|bạn', ['👧', '👦'], true, 'bạn'),
  deed('đánh|bạn', ['👶', '👦'], false, 'bạn'),
  deed('tắt|đèn|khi|ra|khỏi|phòng', ['👶', '💡'], true, 'đèn'),
  deed('để|đèn|sáng|cả|ngày', ['👦', '💡'], false, 'đèn'),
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
    expect(kindsOf(14, 1, false)).toEqual([
      'sentence-picture',
      'sentence-picture',
      'picture-sentence',
    ]);
    expect(kindsOf(14, 2, true)).toEqual([
      'sentence-true-false',
      'sentence-true-false',
      'sentence-picture',
    ]);
    expect(kindsOf(14, 3, true)).toEqual([
      'sentence-true-false',
      'picture-sentence',
      'order',
      'fill-word',
    ]);
    expect(kindsOf(13, 1, true, [])).toEqual([]);
  });

  it('match-halves: three first halves, three second halves, no alsoTakes clash', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = matchHalves(mulberry32(seed), 15, 1, HAND15);
        expect(item.kind).toBe('match-halves');
        expect(solve(item, [], HAND15)).toBe('match-halves');
      }
    }
    setLanguage('vi');
  });

  it('right-deed: one good button, the same-about bad one beside it; tier 3 asks back', () => {
    let reversed = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = rightDeed(mulberry32(seed), 16, 3, DEEDS);
        expect(item.kind).toBe('right-deed');
        expect(solve(item, [], DEEDS)).toBe('right-deed');
        if (item.story.key === 'wrongDeed') reversed++;
      }
    }
    setLanguage('vi');
    expect(reversed).toBeGreaterThan(120);
    expect(reversed).toBeLessThan(280);
  });

  it('deed-true-false: half right, a third of the right ones carry không', () => {
    let right = 0;
    let rightKhong = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = deedTrueFalse(mulberry32(seed), 16, 2, DEEDS);
        expect(item.kind).toBe('deed-true-false');
        expect(solve(item, [], DEEDS)).toBe('deed-true-false');
        const step = item.steps[0];
        if (step?.kind === 'verdict' && step.answer) {
          right++;
          if (item.word.split(' ').includes('không')) rightKhong++;
        }
      }
    }
    setLanguage('vi');
    expect(right).toBeGreaterThan(140);
    expect(right).toBeLessThan(260);
    expect(rightKhong / right).toBeGreaterThanOrEqual(1 / 3);
  });

  it('sentence-picture and picture-sentence take the deed table', () => {
    for (let seed = 0; seed < 200; seed++) {
      expect(solve(sentencePicture(mulberry32(seed), 16, 1, DEEDS), [], DEEDS)).toBe(
        'sentence-picture',
      );
      expect(solve(pictureSentence(mulberry32(seed), 16, 2, DEEDS), [], DEEDS)).toBe(
        'picture-sentence',
      );
    }
  });

  it('kindsFor 15–16 follows the table of forms', () => {
    const kindsOf = (stage: number, tier: 1 | 2 | 3) =>
      kindsFor13To16(stage, tier, true, HAND15, DEEDS).map(
        (make, at) => make(mulberry32(at * 19 + stage), stage, tier).kind,
      );
    expect(kindsOf(15, 1)).toEqual(['match-halves', 'match-halves', 'sentence-picture']);
    expect(kindsOf(15, 2)).toEqual(['order', 'order', 'fill-word']);
    expect(kindsOf(15, 3)).toEqual(['fill-word', 'fill-word', 'order', 'match-halves']);
    expect(kindsOf(16, 1)).toEqual(['right-deed', 'right-deed', 'sentence-picture']);
    expect(kindsOf(16, 2)).toEqual(['deed-true-false', 'deed-true-false', 'picture-sentence']);
    expect(kindsOf(16, 3)).toEqual(['right-deed', 'deed-true-false', 'picture-sentence']);
    expect(kindsFor13To16(15, 1, true, [], DEEDS)).toEqual([]);
    expect(kindsFor13To16(16, 1, true, HAND15, [])).toEqual([]);
  });
});
