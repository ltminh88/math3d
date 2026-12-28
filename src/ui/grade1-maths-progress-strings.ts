// Words of the parent's grade-1 maths progress, in their own table: the sticker book's
// progress strings are full, and these rows are a list of their own.
import { defineStrings } from '../i18n/i18n';

export const tg = defineStrings('grade1MathsProgress', {
  vi: {
    title: 'Toán lớp 1',
    button: 'Tiến bộ Toán',
    passed: 'Đã qua {passed}/{stages} chặng',
    recent: '{tried} câu gần nhất: đúng ngay lần đầu {correct} câu',
    empty: 'Bé chưa chơi chặng Toán nào.',
  },
  en: {
    title: 'Grade 1 maths',
    button: 'Maths progress',
    passed: '{passed} of {stages} stages passed',
    recent: 'Last {tried} questions: {correct} right first time',
    empty: 'No maths stages played yet.',
  },
});
