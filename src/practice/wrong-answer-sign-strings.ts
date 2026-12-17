// Math plan Phase 9 wrong-answer explanations (gấp / giảm swaps, choose the
// sign, convenient computation) plus the Q137 sign-choice nudges, split out
// of wrong-answer-strings.ts so that table stops growing. Spread into the
// wrongAnswer namespace (twa) so the same renderer reads them.
export const SIGN_WRONG_ANSWER_VI = {
  themNotGap: 'Bạn đang thêm {n}. Gấp {a} lên {n} lần là lấy {a} nhân với {n} nhé.',
  gapNotThem: 'Bạn đang gấp lên {n} lần. Thêm {n} đơn vị chỉ là cộng thêm {n} thôi nhé.',
  botNotGiam: 'Bạn đang bớt đi {n}. Giảm {a} đi {n} lần là lấy {a} chia cho {n} nhé.',
  giamNotBot: 'Bạn đang giảm đi {n} lần. Bớt đi {n} đơn vị chỉ là trừ đi {n} thôi nhé.',
  signMismatch: 'Thử tính {a} {op} {b} xem được bao nhiêu. Có bằng {c} không nhỉ?',
  signSubInsufficient: 'Thử nhìn nhé: {a} có đủ để bớt đi {b} không nhỉ?',
  signDivInexact: 'Thử xem nhé: {a} có chia đều cho {b} được không nhỉ?',
  notRoundPairAdd:
    'Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.',
  notRoundPairMul:
    'Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.',
};

export const SIGN_WRONG_ANSWER_EN = {
  themNotGap: 'You added {n}. {n} times as big means {a} multiplied by {n}.',
  gapNotThem: 'You made it {n} times as big. Adding {n} just means plus {n}.',
  botNotGiam: 'You took away {n}. {n} times smaller means {a} divided by {n}.',
  giamNotBot: 'You made it {n} times smaller. Taking away {n} just means minus {n}.',
  signMismatch: 'Try {a} {op} {b}: what do you get? Is it {c}?',
  signSubInsufficient: 'Look again: is {a} enough to take {b} away?',
  signDivInexact: 'Have a look: can {a} be split equally into {b} groups?',
  notRoundPairAdd:
    'That way works, but it is slow. Find two numbers that add up to a whole ten and add them first.',
  notRoundPairMul:
    'That way works, but it is slow. Find two numbers that multiply to a whole ten and multiply them first.',
};
