// Term-test words: the test name, the one-line rule and the twenty area
// names of both grades, in Vietnamese and English. Area codes are the slot
// tables' codes, grade 3 first then grade 1, each in slot order.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { GRADE3_TERM_TEST_SLOTS } from '../learning/term-test-grade3-slots';
import { termTestAreaName, tt } from './term-test-strings';

const GRADE1_AREAS = [
  'counting',
  'more-less',
  'parts-and-sequence',
  'add-10',
  'take-10',
  'compare-sums',
  'flat-shapes',
  'solids-and-places',
  'picture-stories',
  'challenge',
] as const;

afterEach(() => setLanguage('vi'));

describe('term-test strings', () => {
  it('names the test and its rule in both languages', () => {
    setLanguage('vi');
    expect(tt('title')).toBe('Thi thử cuối học kì 1');
    expect(tt('rulesLine')).toBe('10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý');
    setLanguage('en');
    expect(tt('title')).toBe('Term 1 practice test');
    expect(tt('rulesLine')).toBe('10 questions · 1 point for right first time · no hints');
  });

  it('names every grade-3 and grade-1 area in both languages', () => {
    const areas = [...GRADE3_TERM_TEST_SLOTS.map((slot) => slot.area), ...GRADE1_AREAS];
    expect(areas).toHaveLength(20);
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const area of areas) {
        const name = termTestAreaName(area);
        expect(name.trim().length, `${lang} ${area}`).toBeGreaterThan(0);
        expect(name, `${lang} ${area}`).not.toBe(area);
      }
    }
  });

  it('keeps the agreed Vietnamese area names', () => {
    setLanguage('vi');
    expect(GRADE3_TERM_TEST_SLOTS.map((slot) => termTestAreaName(slot.area))).toEqual([
      'Số đến 1\u202F000',
      'Cộng, trừ trong 1\u202F000',
      'Bảng nhân, bảng chia',
      'Một phần mấy',
      'Hình học',
      'Nhân, chia trong 100',
      'Đo lường',
      'Nhân, chia trong 1\u202F000',
      'Biểu thức, gấp mấy lần',
      'Bài toán hai bước',
    ]);
    // The thousands space is the narrow no-break space, so a narrow result
    // cell never breaks "1 000" across lines; English writes it the same way.
    for (const area of ['numbers-1000', 'add-sub-1000', 'mul-div-1000']) {
      expect(termTestAreaName(area)).toContain('1\u202F000');
      setLanguage('en');
      expect(termTestAreaName(area)).toContain('1\u202F000');
      setLanguage('vi');
    }
    expect(GRADE1_AREAS.map((area) => termTestAreaName(area))).toEqual([
      'Đếm',
      'Nhiều hơn, ít hơn, dấu',
      'Mấy và mấy, dãy số',
      'Gộp lại, cộng trong 10',
      'Bớt đi, trừ trong 10',
      'So sánh, nối phép tính',
      'Hình phẳng',
      'Khối và vị trí',
      'Bài toán bằng tranh',
      'Thử thách',
    ]);
  });

  it('keeps the English area names the game already uses', () => {
    setLanguage('en');
    expect(GRADE3_TERM_TEST_SLOTS.map((slot) => termTestAreaName(slot.area))).toEqual([
      'Numbers to 1\u202F000',
      'Add and subtract within 1\u202F000',
      'Multiplication and division tables',
      'Unit fractions',
      'Geometry',
      'Multiply and divide within 100',
      'Measuring',
      'Multiply and divide within 1\u202F000',
      'Expressions, times as many',
      'Two-step word problems',
    ]);
    expect(GRADE1_AREAS.map((area) => termTestAreaName(area))).toEqual([
      'Counting',
      'More, fewer and signs',
      'Parts of a number, sequences',
      'Put together, add within 10',
      'Take away, subtract within 10',
      'Comparing and matching sums',
      'Flat shapes',
      'Solids and places',
      'Picture problems',
      'Challenge',
    ]);
  });
});
