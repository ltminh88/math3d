// The sentence forms of stages 9–12, drawn from a small hand-written table until the real
// sentence tables stand: each form solves from what the child sees, in both languages.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { ShortSentence } from './short-sentence';
import { buildStep } from './viet-build-step';
import { fillWord } from './viet-fill-word';
import { order } from './viet-find-forms';
import { fixSentence } from './viet-fix-sentence';
import { kindsFor9To12 } from './viet-kinds-9-12';
import { listenSentence } from './viet-listen-sentence';
import { matchSentence } from './viet-match-sentence';
import { sentencePicture } from './viet-sentence-picture';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';

const s = (
  cards: string,
  who: string,
  what: string,
  asked: string,
  wrong: [string, string],
): ShortSentence => ({ cards: cards.split('|'), pictures: [who, what], asked, wrong });

const HAND_SENTENCES: readonly ShortSentence[] = [
  s('mẹ|mua|cá', '👩', '🐟', 'cá', ['thịt', 'rau']),
  s('bố|sửa|xe đạp', '👨', '🚲', 'xe đạp', ['xe máy', 'ô tô']),
  s('bé|vẽ|nhà', '👶', '🏠', 'nhà', ['trường', 'chợ']),
  s('bà|mua|cà chua', '👵', '🍅', 'cà chua', ['khoai', 'hành']),
  s('mẹ|pha|trà', '👩', '🍵', 'trà', ['sữa', 'cà phê']),
  s('bé|giữ|ba lô', '👶', '🎒', 'ba lô', ['mũ', 'vở']),
  s('bố|mua|gà', '👨', '🐔', 'gà', ['vịt', 'heo']),
  s('bà|mở|thư', '👵', '✉️', 'thư', ['sách', 'vở']),
  s('cô|vẽ|cờ', '👩‍🏫', '🚩', 'cờ', ['hoa', 'nhà']),
  s('mẹ|mua|sữa', '👩', '🥛', 'sữa', ['trà', 'nước']),
  s('bé|ăn|cơm', '👶', '🍚', 'cơm', ['cháo', 'bánh']),
  s('bố|giữ|búa', '👨', '🔨', 'búa', ['cưa', 'đinh']),
];

afterAll(() => setLanguage('vi'));

describe('sentence forms of stages 9–12', () => {
  it('fill-word: blank in the story, asked and its two wrong words on the buttons', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = fillWord(mulberry32(seed), 9, 2, HAND_SENTENCES);
        expect(item.kind).toBe('fill-word');
        expect(solve(item, [], HAND_SENTENCES)).toBe('fill-word');
        const step = item.steps[0];
        expect(step?.kind).toBe('choice');
        if (step?.kind !== 'choice') continue;
        expect(step.options).toHaveLength(3);
        expect(renderVietPrompt(step.solved ?? { key: '' })).toBe(item.word);
        expect(item.story.params?.blank).toContain('___');
      }
    }
    setLanguage('vi');
  });

  it('match-sentence: three sentences, three picture pairs, two sharing a picture', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = matchSentence(mulberry32(seed), 9, 1, HAND_SENTENCES);
        expect(item.kind).toBe('match-sentence');
        expect(solve(item, [], HAND_SENTENCES)).toBe('match-sentence');
      }
    }
    setLanguage('vi');
  });

  it('listen-sentence: the whole sentence is spoken, three picture pairs to choose', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = listenSentence(mulberry32(seed), 10, 1, HAND_SENTENCES);
        expect(item.kind).toBe('listen-sentence');
        expect(item.needsVoice).toBe(true);
        expect(item.spoken).toBe(item.word);
        expect(solve(item, [], HAND_SENTENCES)).toBe('listen-sentence');
      }
    }
    setLanguage('vi');
  });

  it('fix-sentence: the printed sentence carries the first wrong word, pictures on the card', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = fixSentence(mulberry32(seed), 11, 2, HAND_SENTENCES);
        expect(item.kind).toBe('fix-sentence');
        expect(solve(item, [], HAND_SENTENCES)).toBe('fix-sentence');
        expect(item.scene?.kind).toBe('g1-word-picture');
      }
    }
    setLanguage('vi');
  });

  it('sentence-picture: read the sentence, choose its picture pair', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = sentencePicture(mulberry32(seed), 12, 1, HAND_SENTENCES);
        expect(item.kind).toBe('sentence-picture');
        expect(solve(item, [], HAND_SENTENCES)).toBe('sentence-picture');
      }
    }
    setLanguage('vi');
  });

  it('order takes the sentence table of the stage', () => {
    for (let seed = 0; seed < 100; seed++) {
      const item = order(mulberry32(seed), 10, 2, HAND_SENTENCES);
      expect(item.kind).toBe('order');
      expect(solve(item, [], HAND_SENTENCES)).toBe('order');
    }
  });

  it('kindsFor 9–12 follows the table of forms, sentence forms only with a table', () => {
    const forms = {
      pictureWord: () => fillWord(mulberry32(1), 9, 1, HAND_SENTENCES),
      pictureWordTone: () => fillWord(mulberry32(1), 9, 1, HAND_SENTENCES),
      wordPicture: () => fillWord(mulberry32(1), 9, 1, HAND_SENTENCES),
      listenPicture: () => fillWord(mulberry32(1), 9, 1, HAND_SENTENCES),
    };
    const kindsOf = (stage: number, tier: 1 | 2 | 3, voice: boolean, table = HAND_SENTENCES) =>
      kindsFor9To12(stage, tier, voice, forms, table).map(
        (make, at) => make(mulberry32(at * 13 + stage), stage, tier).kind,
      );
    expect(kindsOf(9, 1, true)).toEqual([
      'match-sentence',
      'match-sentence',
      'fill-word',
      'fill-word',
    ]);
    expect(kindsOf(10, 1, true).slice(0, 2)).toEqual(['listen-sentence', 'listen-sentence']);
    expect(kindsOf(10, 1, false)).not.toContain('listen-sentence');
    expect(kindsOf(11, 3, true)).toEqual(['fix-sentence', 'fix-sentence', 'split', 'build']);
    expect(kindsOf(12, 1, true).slice(0, 2)).toEqual(['sentence-picture', 'sentence-picture']);
    // No sentence table yet: no sentence form stands.
    expect(kindsOf(9, 1, true, [])).not.toContain('match-sentence');
  });

  it('build cards mix the rhymes of stages 9–12', () => {
    const rhymeRow = (stage: number, word: string): string[] => {
      for (let seed = 0; seed < 50; seed++) {
        const step = buildStep(mulberry32(seed), stage, word)[0];
        if (step?.kind === 'order' && step.rows) return [...step.rows.rhymes];
      }
      return [];
    };
    expect(rhymeRow(9, 'biển')).toContain('yên');
    expect(rhymeRow(10, 'buồn')).toContain('ươn');
    expect(rhymeRow(11, 'hoa')).toContain('a');
    expect(rhymeRow(11, 'thuyền')).toContain('iên');
  });
});
