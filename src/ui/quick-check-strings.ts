import { defineStrings } from '../i18n/i18n';

/** Quick-check strings (Phase 5B): vi is the source, written for kids aged 7-9. The check
 * never feels like a test: no score, no red, and the finish screen only says what we
 * will practise together. */
export const tq = defineStrings('quick-check', {
  vi: {
    button: 'Kiểm tra nhanh',
    title: 'Kiểm tra nhanh',
    itemOf: 'Câu {n}/{total}',
    leave: 'Dừng lại',
    finishTitle: 'Xong rồi!',
    backToWorld: 'Về thế giới',
    focusLine: 'Mình sẽ luyện thêm: {skills}',
    noFocus: 'Bạn làm tốt lắm! Mình sẽ ôn lại cùng nhau nhé.',
    focusAddSub: 'cộng, trừ có nhớ',
    focusConvert: 'đổi đơn vị độ dài',
    focusMixed: 'đơn vị độ dài hỗn hợp',
    focusCompare: 'so sánh độ dài',
  },
  en: {
    button: 'Quick check',
    title: 'Quick check',
    itemOf: 'Question {n} of {total}',
    leave: 'Stop for now',
    finishTitle: 'Done!',
    backToWorld: 'Back to the world',
    focusLine: 'We will practise more: {skills}',
    noFocus: 'Great work! We will review together.',
    focusAddSub: 'adding and subtracting with regrouping',
    focusConvert: 'converting length units',
    focusMixed: 'mixed length units',
    focusCompare: 'comparing lengths',
  },
});
