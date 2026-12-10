// Hint ladder text (Vietnamese verbatim): 1 = count groups, 2 = repeated addition,
// anything else (0, 3+) = full worked answer.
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
      return `Có ${a} nhóm, mỗi nhóm ${b} viên đá. Hãy đếm từng nhóm nhé!`;
    case 2:
      return `Cộng các nhóm lại: ${Array(a).fill(b).join(' + ')} = ?`;
    default:
      // The product comes from the factors, not `answer`: the asked value varies by form.
      return `${a} nhóm, mỗi nhóm ${b} viên đá: ${a} × ${b} = ${a * b}. Mình cùng thử lại nhé!`;
  }
}
