// The syllable table and where the tone mark sits: joining the three parts writes the word
// exactly, and splitting gives the same three parts back.
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import { STAGE_SOUNDS } from './learning-order';
import { isSoundSyllable, joinSyllable, soundTriple, splitSyllable, TONE_NAMES } from './syllable';

const parts = (word: string) => {
  const split = splitSyllable(word);
  return split && [split.initial, split.rhyme, split.tone];
};

describe('the eight fixes', () => {
  it('quý, quỳ, quỹ are qu + y', () => {
    expect(parts('quý')).toEqual(['qu', 'y', 'sac']);
    expect(parts('quỳ')).toEqual(['qu', 'y', 'huyen']);
    expect(parts('quỹ')).toEqual(['qu', 'y', 'nga']);
  });
  it('gìn is gi + in', () => expect(parts('gìn')).toEqual(['gi', 'in', 'huyen']));
  it('y is never a first sound', () => {
    expect(parts('ya')).not.toEqual(['y', 'a', 'ngang']);
    expect(STAGE_SOUNDS[2]?.initials).not.toContain('y');
  });
  it('a rhyme outside the table is refused', () => {
    expect(isSoundSyllable('cake')).toBe(false);
    expect(isSoundSyllable('banana')).toBe(false);
  });
  it('rhyme y after another first sound is refused', () => {
    expect(isSoundSyllable('lý')).toBe(false);
    expect(isSoundSyllable('mỹ')).toBe(false);
    expect(isSoundSyllable('quý')).toBe(true);
  });
  it('iê without a first sound and yê with one are refused', () => {
    expect(isSoundSyllable('iên')).toBe(false);
    expect(isSoundSyllable('tyên')).toBe(false);
    expect(isSoundSyllable('yên')).toBe(true);
    expect(isSoundSyllable('tiên')).toBe(true);
  });
  it('joining then splitting gives the same three parts back', () => {
    const initials = ['', ...new Set(STAGE_SOUNDS.flatMap((s) => s.initials))];
    const rhymes = [...new Set(STAGE_SOUNDS.flatMap((s) => s.rhymes))];
    for (const initial of initials)
      for (const rhyme of rhymes)
        for (const tone of ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang'] as const) {
          if (!soundTriple(initial, rhyme, tone)) continue;
          const joined = joinSyllable(initial, rhyme, tone);
          expect(parts(joined), `${initial}+${rhyme}+${tone}=${joined}`).toEqual([
            initial,
            rhyme,
            tone,
          ]);
        }
  });
  it('the ngang card says không dấu', () => expect(TONE_NAMES.ngang).toBe('không dấu'));
});

// Hand-written answer table: word, first sound, rhyme, tone. Joining the three parts must
// write the word exactly, and splitting must give the same three parts back.
const TABLE: readonly (readonly [string, string, string, string])[] = [
  ['quả', 'qu', 'a', 'hoi'],
  ['quà', 'qu', 'a', 'huyen'],
  ['quê', 'qu', 'ê', 'ngang'],
  ['quý', 'qu', 'y', 'sac'],
  ['quỳ', 'qu', 'y', 'huyen'],
  ['quỹ', 'qu', 'y', 'nga'],
  ['quốc', 'qu', 'ôc', 'sac'],
  ['quyển', 'qu', 'uyên', 'hoi'],
  ['quyết', 'qu', 'uyêt', 'sac'],
  ['gia', 'gi', 'a', 'ngang'],
  ['giá', 'gi', 'a', 'sac'],
  ['già', 'gi', 'a', 'huyen'],
  ['gì', 'gi', 'i', 'huyen'],
  ['gìn', 'gi', 'in', 'huyen'],
  ['giếng', 'gi', 'iêng', 'sac'],
  ['giường', 'gi', 'ương', 'huyen'],
  ['ghế', 'gh', 'ê', 'sac'],
  ['nghề', 'ngh', 'ê', 'huyen'],
  ['khoẻ', 'kh', 'oe', 'hoi'],
  ['hoà', 'h', 'oa', 'huyen'],
  ['thuý', 'th', 'uy', 'sac'],
  ['huế', 'h', 'uê', 'sac'],
  ['tuyết', 't', 'uyêt', 'sac'],
  ['thuyền', 'th', 'uyên', 'huyen'],
  ['tía', 't', 'ia', 'sac'],
  ['rùa', 'r', 'ua', 'huyen'],
  ['mưa', 'm', 'ưa', 'ngang'],
  ['cá', 'c', 'a', 'sac'],
  ['bé', 'b', 'e', 'sac'],
  ['khỉ', 'kh', 'i', 'hoi'],
  ['chó', 'ch', 'o', 'sac'],
  ['dê', 'd', 'ê', 'ngang'],
  ['lá', 'l', 'a', 'sac'],
  ['bà', 'b', 'a', 'huyen'],
  ['bố', 'b', 'ô', 'sac'],
  ['hồ', 'h', 'ô', 'huyen'],
  ['lê', 'l', 'ê', 'ngang'],
  ['ô', '', 'ô', 'ngang'],
  ['ý', '', 'y', 'sac'],
  ['yên', '', 'yên', 'ngang'],
  ['tiên', 't', 'iên', 'ngang'],
  ['sách', 's', 'ach', 'sac'],
  ['hộp', 'h', 'ôp', 'nang'],
  ['đường', 'đ', 'ương', 'huyen'],
  ['trường', 'tr', 'ương', 'huyen'],
  ['phở', 'ph', 'ơ', 'hoi'],
  ['sữa', 's', 'ưa', 'nga'],
  ['cửa', 'c', 'ưa', 'hoi'],
  ['ngựa', 'ng', 'ưa', 'nang'],
  ['xoài', 'x', 'oai', 'huyen'],
  ['chuối', 'ch', 'uôi', 'sac'],
  ['bướm', 'b', 'ươm', 'sac'],
  ['kẹo', 'k', 'eo', 'nang'],
  ['mèo', 'm', 'eo', 'huyen'],
  ['cầu', 'c', 'âu', 'huyen'],
  ['túi', 't', 'ui', 'sac'],
  ['sao', 's', 'ao', 'ngang'],
  ['gấu', 'g', 'âu', 'sac'],
  ['nấm', 'n', 'âm', 'sac'],
  ['bàn', 'b', 'an', 'huyen'],
  ['cơm', 'c', 'ơm', 'ngang'],
  ['chim', 'ch', 'im', 'ngang'],
  ['đèn', 'đ', 'en', 'huyen'],
  ['cam', 'c', 'am', 'ngang'],
  ['bánh', 'b', 'anh', 'sac'],
];

describe('the tone sits in the rhyme, never on qu or gi', () => {
  it('the hand-written table joins and splits exactly', () => {
    expect(TABLE.length).toBeGreaterThanOrEqual(40);
    for (const [word, initial, rhyme, tone] of TABLE) {
      expect(parts(word), word).toEqual([initial, rhyme, tone]);
      expect(joinSyllable(initial, rhyme, tone as never), word).toBe(word);
      expect(isSoundSyllable(word), word).toBe(true);
    }
  });
  it('a tone written on the u of qu or the i of gi is not sound', () => {
    for (const word of ['qủa', 'qùa', 'qúy', 'gìa', 'gỉo', 'gìêng', 'hòa', 'thúy', 'khỏe'])
      expect(isSoundSyllable(word), word).toBe(false);
  });
  it('common words stay unblocked: the list names exact syllables with their tone', () => {
    for (const word of [
      'đi',
      'ngủ',
      'đủ',
      'dài',
      'mũ',
      'củ',
      'cũ',
      'cầm',
      'điện',
      'đeo',
      'buổi',
      'que',
      'màn',
      'tàu',
    ])
      expect(isBlockedSyllable(word), word).toBe(false);
  });
});
