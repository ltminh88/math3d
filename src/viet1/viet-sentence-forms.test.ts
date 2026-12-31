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
import { listenSentence, pairOption } from './viet-listen-sentence';
import { matchSentence } from './viet-match-sentence';
import { singleEmoji } from './viet-sentence-pick';
import { sentencePicture } from './viet-sentence-picture';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';
import { canDealWrongScenes, wrongSentences } from './viet-wrong-scenes';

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
  s('bố|ăn|cá', '👨', '🐟', 'cá', ['cơm', 'bánh']),
  s('bé|mua|sữa', '👶', '🥛', 'sữa', ['trà', 'nước']),
  s('bà|vẽ|nhà', '👵', '🏠', 'nhà', ['trường', 'chợ']),
  s('cô|khám|bé', 'svg:nurse', '👶', 'bé', ['mẹ', 'bà']),
  s('mẹ|ôm|bé', '👩', '👶', 'bé', ['bà', 'cô']),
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
        // The solved line is the sentence as a book prints it.
        expect(renderVietPrompt(step.solved ?? { key: '' })).toBe(
          `${item.word.charAt(0).toUpperCase()}${item.word.slice(1)}.`,
        );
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

  it('fix-sentence: the printed sentence carries a wrong word, pictures on the card', () => {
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

  it('singleEmoji counts a joined picture as one, two pictures as two', () => {
    expect(singleEmoji('👩‍🏫')).toBe(true);
    expect(singleEmoji('👨‍🌾')).toBe(true);
    expect(singleEmoji('🧙‍♀️')).toBe(true);
    expect(singleEmoji('✉️')).toBe(true);
    expect(singleEmoji('👩🐟')).toBe(false);
    expect(singleEmoji('svg:nurse')).toBe(false);
  });

  it('wrong pairs share the first picture once and the second once', () => {
    const target = HAND_SENTENCES[0] as ShortSentence;
    for (let seed = 0; seed < 200; seed++) {
      const wrong = wrongSentences(mulberry32(seed), target, HAND_SENTENCES);
      expect(wrong).toHaveLength(2);
      const texts = wrong.map((one) => one.cards.join(' '));
      expect(new Set(texts).size).toBe(2);
      expect(
        wrong.some(
          (one) => one.pictures[0] === target.pictures[0] && one.pictures[1] !== target.pictures[1],
        ),
      ).toBe(true);
      expect(
        wrong.some(
          (one) => one.pictures[1] === target.pictures[1] && one.pictures[0] !== target.pictures[0],
        ),
      ).toBe(true);
    }
  });

  it('a pair button carries its scene sentence and both pictures, svg allowed', () => {
    const nurse = HAND_SENTENCES.find((one) => one.pictures[0] === 'svg:nurse') as ShortSentence;
    const option = pairOption(nurse, true);
    expect(option.id).toBe('cô khám bé');
    expect(option.label).toEqual({ key: 'word', params: { word: 'cô khám bé' } });
    expect(option.drawing).toBe('picture:svg:nurse|👶');
    // The svg scene can stand as the right button of sentence-picture.
    const seen = new Set<string>();
    for (let seed = 0; seed < 400; seed++) {
      const item = sentencePicture(mulberry32(seed), 12, 1, HAND_SENTENCES);
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      for (const one of step.options) seen.add(one.drawing ?? '');
      expect(solve(item, [], HAND_SENTENCES)).toBe('sentence-picture');
    }
    expect(seen.has('picture:svg:nurse|👶')).toBe(true);
  });

  it('listen-sentence: a read-alike pair sharing a picture never stands beside, nor counts', () => {
    // giỏ and dỏ read the same somewhere: the alike scene shares the first picture,
    // the only other neighbour shares the second, so no two wrong scenes can be dealt.
    const target = s('bà|giữ|giỏ', '👵', '🧺', 'giỏ', ['rổ', 'thúng']);
    const alike = s('bà|giữ|dỏ', '👵', '🍎', 'dỏ', ['rổ', 'thúng']);
    const second = s('bé|mua|giỏ', '👶', '🧺', 'giỏ', ['rổ', 'thúng']);
    const thin = [target, alike, second];
    expect(canDealWrongScenes(target, thin, { key: 'alike', test: (one) => one === alike })).toBe(
      false,
    );
    for (let seed = 0; seed < 50; seed++)
      expect(() => listenSentence(mulberry32(seed), 10, 1, thin)).toThrow();
    // With a third neighbour the question stands, and the alike scene is never dealt.
    const first = s('bà|mua|trà', '👵', '🍵', 'trà', ['sữa', 'nước']);
    const table = [...thin, first];
    let dealt = 0;
    for (let seed = 0; seed < 400; seed++) {
      const item = listenSentence(mulberry32(seed), 10, 1, table);
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      const ids = step.options.map((one) => one.id);
      if (item.word === 'bà giữ giỏ') {
        dealt++;
        expect(ids).toHaveLength(3);
        expect(ids).not.toContain('bà giữ dỏ');
      }
    }
    expect(dealt).toBeGreaterThan(0);
  });

  it('match-sentence never takes a sentence with an svg: picture', () => {
    for (let seed = 0; seed < 400; seed++) {
      const item = matchSentence(mulberry32(seed), 9, 1, HAND_SENTENCES);
      const step = item.steps[0];
      expect(step?.kind).toBe('match');
      if (step?.kind !== 'match') continue;
      for (const one of step.right) expect(String(one.label.params?.picture)).not.toContain('svg:');
      expect(item.word).not.toContain('cô khám bé');
    }
  });

  it('fix-sentence prints either wrong word over the seeds', () => {
    const printed = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const item = fixSentence(mulberry32(seed), 11, 2, HAND_SENTENCES);
      printed.add(String(item.story.params?.sentence));
    }
    const both = HAND_SENTENCES.some((one) =>
      one.wrong.every((word) =>
        [...printed].some(
          (text) => text === one.cards.map((c) => (c === one.asked ? word : c)).join(' '),
        ),
      ),
    );
    expect(both).toBe(true);
  });
});
