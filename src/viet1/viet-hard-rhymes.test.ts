// The hard rhymes of stages 9–12: near rhymes for fill-rhyme, two-syllable words in
// fill-rhyme and find-rhyme, and the rhyme pairs read the same somewhere. Hand tables
// stand in until the stage 9–12 word tables reach main.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { STAGE_SOUNDS } from './stage-sounds';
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

  it('find-rhyme asks the new rhyme of the second syllable, hint for two syllables', () => {
    // Stage 9 adds iên and its kin: in "cá biển" the new rhyme stands in the second
    // syllable, so the question asks iên, never a; a two-syllable button takes the
    // two-syllable hint.
    const table: VietWord[] = [
      w('cá biển'),
      w('cá kho'),
      w('bàn ghế'),
      w('mẹ mua cá'),
      w('bé vẽ nhà'),
      w('khoai lang'),
      w('hoa', '🌸'),
      w('bàn', '🪑'),
    ];
    let asked = 0;
    for (let seed = 0; seed < 400; seed++) {
      const item = find(mulberry32(seed), 9, 2, 'find-rhyme', table);
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      if (step.options.some((one) => one.id.includes(' ')))
        expect(item.hints[0]?.[1]?.key).toBe('hintFindRhymeWord');
      if (item.word === 'cá biển') {
        asked++;
        expect(item.story.params?.rhyme).toBe('iên');
      }
    }
    expect(asked).toBeGreaterThan(0);
  });

  it('fill-rhyme and find-rhyme ask a new rhyme or word at least three times in four', () => {
    // Every stage whose real word table stands here; stages 9–12 join when theirs land.
    const stages = Object.keys(WORDS_BY_STAGE)
      .map(Number)
      .filter((stage) => stage >= 5);
    for (const stage of stages) {
      const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
      const own = new Set((WORDS_BY_STAGE[stage] ?? []).map((one) => one.word));
      const isFresh = (word: string, rhyme: string): boolean =>
        freshRhymes.has(rhyme) || own.has(word);
      let fillFresh = 0;
      let findFresh = 0;
      const seeds = 400;
      for (let seed = 0; seed < seeds; seed++) {
        const fill = fillRhyme(mulberry32(seed * 7 + stage), stage, 2, wordsUpTo(stage));
        const fillStep = fill.steps[0];
        if (fillStep?.kind === 'choice') {
          const right = fillStep.options.find((one) => one.correct);
          if (right && isFresh(fill.word, right.id)) fillFresh++;
        }
        const found = find(mulberry32(seed * 11 + stage), stage, 2, 'find-rhyme');
        if (isFresh(found.word, String(found.story.params?.rhyme))) findFresh++;
      }
      expect(fillFresh / seeds, `fill-rhyme stage ${stage}`).toBeGreaterThanOrEqual(0.75);
      expect(findFresh / seeds, `find-rhyme stage ${stage}`).toBeGreaterThanOrEqual(0.75);
    }
  });
});
