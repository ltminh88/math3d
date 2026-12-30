// The sweep that solves every Vietnamese question from what the child sees, in both
// languages. The solver itself lives in viet-test-solver.ts so the stage 5–8 form tests can
// solve their hand-table questions with the same eyes.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { isBlockedSyllable } from './blocked-syllables';
import type { VietItem } from './viet-generators';
import { type Form, solve } from './viet-test-solver';
import { items, TIERS } from './viet-test-sweep';

afterAll(() => setLanguage('vi'));

describe('solving every Vietnamese question from what the child sees', () => {
  it('stages 1–8, every tier, in Vietnamese and in English', () => {
    const drawn: VietItem[] = [];
    for (const stage of [1, 2, 3, 4, 5, 6, 7, 8])
      for (const tier of TIERS) drawn.push(...items(stage, tier, true));
    const forms = new Set<Form>();
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const item of drawn) forms.add(solve(item));
    }
    setLanguage('vi');
    expect(forms.size).toBe(19);
  }, 60_000);

  it('blocked by sound, by the hand table of syllables already named', () => {
    // hỏi = ngã, first sounds read the same in some region, and y read as i.
    for (const syllable of [
      'quỹ',
      'trết',
      'sí',
      'giú',
      'rú',
      'nghu',
      'ku',
      'xý',
      'sý',
      'đỷ',
      'đỹ',
      'quỉ',
      'quĩ',
    ])
      expect(isBlockedSyllable(syllable), syllable).toBe(true);
    for (const syllable of ['cá', 'quý', 'ý', 'mì', 'lý', 'nghĩ', 'dừa', 'bé'])
      expect(isBlockedSyllable(syllable), syllable).toBe(false);
  });
});
