// Words of the parent's grade-1 maths progress, in their own table: the sticker book's
// progress strings are full, and these rows are a list of their own.
import { defineStrings } from '../i18n/i18n';

export const tg = defineStrings('grade1MathsProgress', {
  vi: {
    title: 'Toán lớp 1',
    titleBoth: 'Tiến bộ lớp 1',
    button: 'Tiến bộ Toán',
    passed: 'Đã qua {passed}/{stages} chặng',
    recent: '{tried} câu gần nhất: đúng ngay lần đầu {correct} câu',
    empty: 'Bé chưa chơi chặng Toán nào.',
    mathsSection: 'Toán',
    vietSection: 'Tiếng Việt',
    vietEmpty: 'Bé chưa chơi chặng Tiếng Việt nào.',
    vietBlock1: 'Âm đầu và dấu',
    vietBlock2: 'Vần',
    vietBlock3: 'Vần khó',
    vietBlock4: 'Đọc câu',
    vietBlock5: 'Câu và truyện',
    vietBlock6: 'Đọc đoạn',
  },
  en: {
    title: 'Grade 1 maths',
    titleBoth: 'Grade 1 progress',
    button: 'Maths progress',
    passed: '{passed} of {stages} stages passed',
    recent: 'Last {tried} questions: {correct} right first time',
    empty: 'No maths stages played yet.',
    mathsSection: 'Maths',
    vietSection: 'Vietnamese',
    vietEmpty: 'No Vietnamese stages played yet.',
    vietBlock1: 'Sounds and tones',
    vietBlock2: 'Rhymes',
    vietBlock3: 'Hard rhymes',
    vietBlock4: 'Reading sentences',
    vietBlock5: 'Sentences and stories',
    vietBlock6: 'Reading passages',
  },
});
