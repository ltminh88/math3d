// The hard rhymes of stages 9–12: near rhymes for fill-rhyme, two-syllable words in
// fill-rhyme and find-rhyme, and the rhyme pairs read the same somewhere. Hand tables
// stand in until the stage 9–12 word tables reach main.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { fillRhyme } from './viet-fill-rhyme';
import { find } from './viet-find-forms';
import { nearRhymes, rhymesReadAlike } from './viet-rhyme-groups';
import { solve } from './viet-test-solver';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

const w = (word: string, picture?: string): VietWord => ({ word, phrase: word, picture });

afterAll(() => setLanguage('vi'));

describe('hard rhymes of stages 9–12', () => {
  it('wordsUpTo holds every word of every stage table there is', () => {
    for (const [stage, table] of Object.entries(WORDS_BY_STAGE)) {
      const upTo = wordsUpTo(Number(stage));
      for (const word of table) expect(upTo).toContain(word);
    }
  });

  it('nearRhymes knows the glide rhymes and the confusable pairs', () => {
    const near: [string, string][] = [
      ['iêu', 'êu'],
      ['iêu', 'iu'],
      ['iêu', 'ươu'],
      ['uôi', 'ôi'],
      ['uôi', 'ui'],
      ['uôi', 'ươi'],
      ['ươi', 'ơi'],
      ['ươi', 'ưi'],
      ['ươu', 'ưu'],
      ['oa', 'oe'],
      ['oa', 'a'],
      ['oai', 'ai'],
      ['uyên', 'iên'],
      ['uê', 'ê'],
      ['uy', 'y'],
      ['oăng', 'ăng'],
      ['uơ', 'ơ'],
    ];
    for (const [a, b] of near) {
      expect(nearRhymes(a, b), `${a} near ${b}`).toBe(true);
      expect(nearRhymes(b, a), `${b} near ${a}`).toBe(true);
    }
  });

  it('rhymes read the same somewhere cover the plan pairs', () => {
    const alike: [string, string][] = [
      ['iêm', 'im'],
      ['iêp', 'ip'],
      ['iêu', 'yêu'],
      ['iêu', 'iu'],
      ['uôm', 'um'],
      ['uôi', 'ui'],
      ['ươm', 'ưm'],
      ['ươp', 'ưp'],
      ['ươi', 'ưi'],
      ['ươu', 'ưu'],
      ['iêu', 'ươu'],
    ];
    for (const [a, b] of alike) {
      expect(rhymesReadAlike(a, b), `${a} read like ${b}`).toBe(true);
      expect(rhymesReadAlike(b, a), `${b} read like ${a}`).toBe(true);
    }
  });

  it('fill-rhyme asks a two-syllable pictured word at its new rhyme', () => {
    const table: VietWord[] = [
      w('chìa khoá', '🔑'),
      w('hoa', '🌸'),
      w('loa', '📣'),
      w('xoài', '🥭'),
      w('bàn', '🪑'),
      w('cá', '🐟'),
    ];
    const seen = new Set<string>();
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = fillRhyme(mulberry32(seed), 11, 2, table);
        seen.add(item.word);
        expect(solve(item, table)).toBe('fill-rhyme');
        if (item.word === 'chìa khoá') expect(item.story.params?.blank).toBe('chìa kh_');
      }
    }
    setLanguage('vi');
    expect(seen.has('chìa khoá')).toBe(true);
    expect(seen.has('hoa')).toBe(true);
  });

  it('find-rhyme asks two-syllable words, pictured or not, from stage 9', () => {
    const table: VietWord[] = [
      w('chìa khoá'),
      w('hoa', '🌸'),
      w('bàn ghế'),
      w('cửa sổ'),
      w('mẹ mua cá'),
      w('bé vẽ nhà'),
      w('khoai lang'),
      w('cá kho'),
    ];
    const seen = new Set<string>();
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const item = find(mulberry32(seed), 11, 2, 'find-rhyme', table);
        seen.add(item.word);
        expect(solve(item, table)).toBe('find-rhyme');
        const step = item.steps[0];
        if (step?.kind !== 'choice') continue;
        const twoSyllable = step.options.some((one) => one.id.includes(' '));
        if (twoSyllable) expect(item.story.key).toBe('findRhymeWord');
      }
    }
    setLanguage('vi');
    expect([...seen].some((word) => word.includes(' '))).toBe(true);
  });
});
