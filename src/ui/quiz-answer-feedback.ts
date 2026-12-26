import { defineStrings } from '../i18n/i18n';
import { translateLongText } from '../i18n/legacy-translator';
import { appendRewardPopOn } from '../levels/shared/reward-pop';
import { formatNumber } from '../numbers/numbers-format';
import type { Question } from '../quiz/question-types';
import { tableQuestionSolved } from '../quiz/table-question-forms';
import { icon } from './icons';
import { wordProblemCorrect } from './quiz-word-problem-strings';

/** Quiz feedback and reward pop. Strings: vi is the source, written for kids aged 7-9.
 * The praise lives here, not in the legacy table — that table is frozen
 * by the golden corpus (legacy-translator.golden.test.ts). */
export const tq = defineStrings('quiz', {
  vi: {
    noRewardPraise: 'Lần sau mình thử đúng ngay từ lần đầu nhé!',
    hintsUsedUp: 'Đã xem hết gợi ý',
  },
  en: {
    noRewardPraise: "Next time, let's try to get it right the first time!",
    hintsUsedUp: 'No more hints',
  },
});

/** The floating reward pop: only what was actually paid, never "+0". */
export function showQuizRewardPop(
  button: HTMLElement,
  reward: { xp: number; coins: number },
): void {
  appendRewardPopOn(button, (pop) => {
    pop.textContent =
      reward.coins > 0
        ? `+${formatNumber(reward.xp)} XP · +${formatNumber(reward.coins)}`
        : `+${formatNumber(reward.xp)} XP`;
    if (reward.coins > 0) pop.insertAdjacentHTML('beforeend', icon('coin'));
  });
}

/**
 * The correct-answer feedback line. Praise follows how the child answered,
 * never the coins: a coinless reward (the practice cell after its daily
 * coin) keeps the correct line and shows no coin amount, never "+0".
 */
export function correctFeedbackText(
  question: Question,
  comboTail: string,
  reward: { xp: number; coins: number },
): string {
  if (question.word) return wordProblemCorrect(question, comboTail, reward);
  if (reward.xp === 0 && reward.coins === 0) {
    const solved = translateLongText(`✓ Chính xác! ${tableQuestionSolved(question)}. `);
    return `${solved}${tq('noRewardPraise')}${comboTail}`;
  }
  const coinTail = reward.coins > 0 ? ` · +${formatNumber(reward.coins)} xu` : '';
  return translateLongText(
    `✓ Chính xác! ${tableQuestionSolved(question)}. +${formatNumber(reward.xp)} XP${coinTail}${comboTail}`,
  );
}
