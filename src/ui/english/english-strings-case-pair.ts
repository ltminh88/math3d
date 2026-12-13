// Case-pair board strings, spread into the english-island namespace
// (english-strings.ts) so that file stays under the line limit.
export const CASE_PAIR_STRINGS_VI = {
  hintCasePairSound: 'Bạn nghe tên chữ rồi tìm chữ thường ứng với chữ hoa nhé.',
  hintCasePairShown: 'Chữ đúng đã sáng lên. Bạn chạm chữ đó nhé.',
  wrongCasePair: 'Chưa đúng rồi. Bạn nhìn kĩ chữ hoa rồi tìm chữ thường ứng với nó nhé.',
  cueCasePair: 'Chạm vào chữ thường ứng với chữ hoa này.',
  casePairSameBoard: 'Chữ này bạn vừa kiểm tra rồi. Bạn đổi chữ khác rồi kiểm tra lại nhé.',
  casePairCorrectAnswer: 'đáp án đúng',
};

export const CASE_PAIR_STRINGS_EN: Record<keyof typeof CASE_PAIR_STRINGS_VI, string> = {
  hintCasePairSound: 'Listen to the letter name, then find the small letter that goes with it.',
  hintCasePairShown: 'The right letter is lit up. Tap that letter.',
  wrongCasePair: 'Not quite. Look at the big letter and find the small letter that goes with it.',
  cueCasePair: 'Tap the small letter that goes with the big letter.',
  casePairSameBoard: 'You just checked this letter. Change it, then check again.',
  casePairCorrectAnswer: 'the right answer',
};
