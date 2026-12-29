// Splitting one Vietnamese syllable into its first sound, its rhyme and its tone, with every
// exception of the plan named on its own: gi and qu keep part of the rhyme, k/gh/ngh stand only
// before e, ê, i, and a syllable ending in c, ch, p or t carries only sắc or nặng.
import { describe, expect, it } from 'vitest';
import { learnedBy } from './learning-order';
import { isSoundSyllable, splitSyllable } from './syllable';

const parts = (word: string) => {
  const split = splitSyllable(word);
  return split && [split.initial, split.rhyme, split.tone];
};

describe('the exceptions, one by one', () => {
  it('giếng is gi + iêng, not g + iếng', () =>
    expect(parts('giếng')).toEqual(['gi', 'iêng', 'sac']));
  it('giường is gi + ương with huyền', () =>
    expect(parts('giường')).toEqual(['gi', 'ương', 'huyen']));
  it('gia is gi + a', () => expect(parts('gia')).toEqual(['gi', 'a', 'ngang']));
  it('gì is gi + i', () => expect(parts('gì')).toEqual(['gi', 'i', 'huyen']));
  it('quyển is qu + uyên, not qu + yên', () =>
    expect(parts('quyển')).toEqual(['qu', 'uyên', 'hoi']));
  it('quyết is qu + uyêt', () => expect(parts('quyết')).toEqual(['qu', 'uyêt', 'sac']));
  it('quả is qu + a', () => expect(parts('quả')).toEqual(['qu', 'a', 'hoi']));
  it('quê is qu + ê', () => expect(parts('quê')).toEqual(['qu', 'ê', 'ngang']));
  it('quốc is qu + ôc', () => expect(parts('quốc')).toEqual(['qu', 'ôc', 'sac']));
  it('kì keeps k before i, and i is the rhyme', () =>
    expect(parts('kì')).toEqual(['k', 'i', 'huyen']));
  it('y standing alone (y tá) is a rhyme with no first sound', () =>
    expect(parts('y')).toEqual(['', 'y', 'ngang']));
  it('yên is the rhyme yên with no first sound', () =>
    expect(parts('yên')).toEqual(['', 'yên', 'ngang']));
  it('tiên is t + iên', () => expect(parts('tiên')).toEqual(['t', 'iên', 'ngang']));
  it('tía is t + ia with sắc', () => expect(parts('tía')).toEqual(['t', 'ia', 'sac']));
  it('rùa is r + ua with huyền', () => expect(parts('rùa')).toEqual(['r', 'ua', 'huyen']));
  it('mưa is m + ưa', () => expect(parts('mưa')).toEqual(['m', 'ưa', 'ngang']));
  it('hoa is h + oa', () => expect(parts('hoa')).toEqual(['h', 'oa', 'ngang']));
  it('khoẻ is kh + oe with hỏi', () => expect(parts('khoẻ')).toEqual(['kh', 'oe', 'hoi']));
  it('huế is h + uê with sắc', () => expect(parts('huế')).toEqual(['h', 'uê', 'sac']));
  it('tuyết is t + uyêt', () => expect(parts('tuyết')).toEqual(['t', 'uyêt', 'sac']));
  it('thuyền is th + uyên with huyền', () =>
    expect(parts('thuyền')).toEqual(['th', 'uyên', 'huyen']));
  it('ghế keeps gh before ê', () => expect(parts('ghế')).toEqual(['gh', 'ê', 'sac']));
  it('nghề keeps ngh before ê', () => expect(parts('nghề')).toEqual(['ngh', 'ê', 'huyen']));
  it('cá takes c before a', () => expect(parts('cá')).toEqual(['c', 'a', 'sac']));
  it('gà takes g before a', () => expect(parts('gà')).toEqual(['g', 'a', 'huyen']));
  it('ngô takes ng before ô', () => expect(parts('ngô')).toEqual(['ng', 'ô', 'ngang']));
  it('an has no first sound', () => expect(parts('an')).toEqual(['', 'an', 'ngang']));
  it('êm has no first sound', () => expect(parts('êm')).toEqual(['', 'êm', 'ngang']));
});

describe('what is not a sound syllable', () => {
  it('sảch carries hỏi over ch', () => expect(isSoundSyllable('sảch')).toBe(false));
  it('hồp carries huyền over p', () => expect(isSoundSyllable('hồp')).toBe(false));
  it('sách and hộp are sound', () => {
    expect(isSoundSyllable('sách')).toBe(true);
    expect(isSoundSyllable('hộp')).toBe(true);
  });
  it('k before a is not how it is written', () => expect(isSoundSyllable('ká')).toBe(false));
  it('gh before a is not how it is written', () => expect(isSoundSyllable('ghà')).toBe(false));
  it('a hyphenated loanword stays out', () => expect(splitSyllable('cà-phê')).toBeUndefined());
  it('a syllable with no vowel stays out', () => expect(splitSyllable('ch')).toBeUndefined());
});

describe('the order sounds are learned in', () => {
  it('stage 1 knows b and ch but not m or ia', () => {
    const known = learnedBy(1);
    expect(known.initials.has('b')).toBe(true);
    expect(known.initials.has('ch')).toBe(true);
    expect(known.initials.has('m')).toBe(false);
    expect(known.rhymes.has('ia')).toBe(false);
  });
  it('stage 2 adds m, gi and ngh', () => {
    const known = learnedBy(2);
    for (const initial of ['m', 'gi', 'ngh']) expect(known.initials.has(initial)).toBe(true);
  });
  it('stage 3 adds ia, ua, ưa and qu', () => {
    const known = learnedBy(3);
    for (const rhyme of ['ia', 'ua', 'ưa']) expect(known.rhymes.has(rhyme)).toBe(true);
    expect(known.initials.has('qu')).toBe(true);
  });
  it('stage 4 is review: nothing new over stage 3', () => {
    expect(learnedBy(4)).toEqual(learnedBy(3));
  });
});

import { STAGE_SOUNDS } from './learning-order';
import { joinSyllable, soundTriple, TONE_NAMES } from './syllable';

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

import { isBlockedSyllable } from './blocked-syllables';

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
