// Hint ladder text (Vietnamese verbatim): 1 = count groups, 2 = repeated
// addition (b = 1: the times-one rule), anything else (0, 3+) = full worked
// answer. a × b reads "a taken b times", so the ladder counts b groups of a
// and adds a repeated b times — the textbook's multiplication order.
import type { Question } from './question-types';

type HintQuestion = Pick<Question, 'a' | 'b' | 'answer' | 'form' | 'compareTo'> & {
  /** Absent in the golden ladder test: mul wording (the div branch needs it). */
  factKey?: string;
};

/**
 * True when the ladder has nothing new left to show: the last rung, or the next rung
 * repeating the one on screen (the two new forms have only two distinct rungs).
 */
export function hintExhausted(question: HintQuestion, level: number, rungs: number): boolean {
  return level >= rungs || hintText(question, level + 1) === hintText(question, level);
}

export function hintText(question: HintQuestion, level: number): string {
  const { a, b } = question;
  const div = question.factKey?.startsWith('div:') ?? false;
  // The two new forms never leak the answer at any rung — the stone
  // groups and the worked answer would both point straight at it (the fact's
  // own expression is one of the choices; its result is the comparison).
  // Every rung is guidance to compute, never the result.
  if (question.form === 'which-fact') {
    if (level === 1)
      return `Tính từng phép một nhé! Phép nào có kết quả bằng ${question.answer} thì chọn phép đó.`;
    return `Tính cả ba phép rồi so với ${question.answer} nhé! Chỉ có một phép bằng ${question.answer} thôi.`;
  }
  if (question.form === 'compare-sign') {
    const op = div ? `${a} : ${b}` : `${a} × ${b}`;
    const compareTo = question.compareTo ?? 0;
    if (level === 1) return `Tính phép ${op} trước, rồi so với ${compareTo} nhé!`;
    return `Kết quả lớn hơn, nhỏ hơn hay bằng ${compareTo}? Nhớ: dấu > là lớn hơn, dấu < là nhỏ hơn, dấu = là bằng nhau nhé!`;
  }
  switch (level) {
    case 1:
      return `Có ${b} nhóm, mỗi nhóm ${a} viên đá. Hãy đếm từng nhóm nhé!`;
    case 2:
      // One group has nothing to add: state the times-one rule instead
      // (the ruleTimesOne wording of wrong-answer-strings.ts, verbatim).
      if (b === 1)
        return `${a} × 1 nghĩa là ${a} được lấy 1 lần. Lấy đúng 1 lần thì được bao nhiêu nhỉ?`;
      return `Cộng các nhóm lại: ${Array(b).fill(a).join(' + ')} = ?`;
    default:
      // The product comes from the factors, not `answer`: the asked value varies by form.
      return `${b} nhóm, mỗi nhóm ${a} viên đá: ${a} × ${b} = ${a * b}. Mình cùng thử lại nhé!`;
  }
}
