// Value-check board strings, spread into the english-island namespace
// (english-strings.ts) so that file stays under the line limit.
export const VALUE_CHECK_STRINGS_VI = {
  hintValueCheckListen: 'Bạn nghe lại câu rồi nhìn kĩ ba bức tranh nhé.',
  hintValueCheckShown: 'Tranh đúng đã sáng lên. Bạn chạm tranh đó nhé.',
  wrongValueCheck: 'Chưa đúng rồi. Bạn nghe lại câu rồi nhìn kĩ ba bức tranh nhé.',
  cueValueCheck: 'Chạm vào tranh đúng nhé!',
  valueCheckSameBoard: 'Tranh này bạn vừa kiểm tra rồi. Bạn đổi tranh khác rồi kiểm tra lại nhé.',
  valueCheckCorrectAnswer: 'đáp án đúng',
};

export const VALUE_CHECK_STRINGS_EN: Record<keyof typeof VALUE_CHECK_STRINGS_VI, string> = {
  hintValueCheckListen: 'Listen to the sentence again, then look at the three pictures.',
  hintValueCheckShown: 'The right picture is lit up. Tap that picture.',
  wrongValueCheck: 'Not quite. Listen to the sentence again and look at the three pictures.',
  cueValueCheck: 'Tap the right picture!',
  valueCheckSameBoard: 'You just checked this picture. Change it, then check again.',
  valueCheckCorrectAnswer: 'the right answer',
};
