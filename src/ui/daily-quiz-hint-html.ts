// The hint-area HTML for a daily / lesson table item at one rung of the hint ladder,
// through the same translator as the bridge quiz's hint (renderHint in quiz-answer.ts).
import { translateLongText } from '../i18n/legacy-translator';
import { hintText } from '../quiz/hint-text';
import type { Question } from '../quiz/question-types';

export function dailyQuizHintHtml(question: Question, level: number): string {
  return translateLongText(vietnameseHintHtml(question, level));
}

function vietnameseHintHtml(question: Question, level: number): string {
  // The two new forms get guidance text only — the stone groups are
  // the fact's own expression and would point straight at the answer.
  if (question.form === 'which-fact' || question.form === 'compare-sign')
    return `<p>${hintText(question, level)}</p>`;
  if (question.factKey.startsWith('div:')) {
    // The quotient comes from the fact, not `answer`: the asked value varies by form.
    const { a: dividend, b: divisor } = question;
    const quotient = dividend / divisor;
    if (level === 1)
      return `<p>Chia ${dividend} viên đá đều cho ${divisor} bạn. Mỗi bạn được mấy viên? Đếm từng nhóm nhé!</p><div class="stone-groups" aria-label="${divisor} nhóm, mỗi nhóm có ${quotient} viên đá">${Array.from(
        { length: divisor },
        () => `<div class="stone-group">${'<i></i>'.repeat(quotient)}</div>`,
      ).join('')}</div>`;
    if (level === 2) {
      const multiples = Array.from({ length: quotient }, (_, i) => (i + 1) * divisor).join(', ');
      return `<p>Đếm thêm ${divisor}: ${multiples}… Đếm xem có mấy lần ${divisor}?</p>`;
    }
    return `<p>${dividend} : ${divisor} = ${quotient}. Mình cùng thử lại nhé!</p>`;
  }
  return `<p>${hintText(question, level)}</p><div class="stone-groups" aria-label="${question.a} nhóm, mỗi nhóm có ${question.b} viên đá">${Array.from(
    { length: question.a },
    () => `<div class="stone-group">${'<i></i>'.repeat(question.b)}</div>`,
  ).join('')}</div>`;
}
