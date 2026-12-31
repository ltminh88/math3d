// The ten Vietnamese term-test area names, in slot order, both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { VIET1_TERM_TEST_SLOTS } from '../learning/term-test-viet1-slots';
import { termTestAreaName } from './term-test-strings';

afterEach(() => setLanguage('vi'));

describe('Vietnamese term-test area names', () => {
  it('names the ten areas in Vietnamese', () => {
    setLanguage('vi');
    expect(VIET1_TERM_TEST_SLOTS.map((slot) => termTestAreaName(slot.area))).toEqual([
      'Đọc tiếng và từ',
      'Nghe và đọc từ',
      'Vần và tranh',
      'Nối câu',
      'Đọc hiểu',
      'Chính tả và dấu thanh',
      'Điền vần, sửa câu',
      'Xếp câu',
      'Vần có âm cuối',
      'Vần khó và câu',
    ]);
  });

  it('names the ten areas in English', () => {
    setLanguage('en');
    expect(VIET1_TERM_TEST_SLOTS.map((slot) => termTestAreaName(slot.area))).toEqual([
      'Reading words',
      'Listen and read',
      'Rhymes and pictures',
      'Matching sentences',
      'Reading a story',
      'Spelling and tones',
      'Rhymes and sentences',
      'Sentence order',
      'Rhymes with ending sounds',
      'Hard rhymes and sentences',
    ]);
  });
});
