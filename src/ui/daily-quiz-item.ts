// One daily-practice × / : item in the shared dialog (phase 11): the quiz dialog's 3-choice
// rendering (quizBodyHtml), its hint ladder, and a visible "Dừng lại" button. A correct
// answer pays +5 coins, no XP; a wrong answer just climbs the hint ladder — the child keeps
// trying until it is right, or leaves (a half-answered item is recorded as missed).
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { COINS_PER_CORRECT, coinsPopText, questionReward } from '../learning/scoring';
import type { QuestionOutcome } from '../learning/session-recorder';
import { appendRewardPopOn } from '../levels/shared/reward-pop';
import { hintExhausted } from '../quiz/hint-text';
import type { Question } from '../quiz/question-types';
import { tableQuestionFingerprint, tableQuestionSolved } from '../quiz/table-question-forms';
import { td } from './daily-practice-strings';
import { dailyQuizHintHtml } from './daily-quiz-hint-html';
import { gameState } from './game-state';
import { byId } from './icons';
import { setExpressionText } from './kit/expression-spans';
import { lockHintButton, showHintHtml } from './quiz-answer';
import { quizBodyHtml } from './quiz-dialog-templates';

export interface DailyQuizCallbacks {
  /** The item is finished (solved): record it and pay the per-answer coins. */
  onAnswered(outcome: QuestionOutcome): void;
  /** The child asked for the next item (or the results, on the last one). */
  onNext(): void;
  /** The child left mid-item. */
  onLeave(): void;
}

/** Body HTML for the item: an already-counted note, then the quiz dialog's rendering. */
export function quizItemHtml(question: Question, noteText: string | null): string {
  const note = noteText ? `<p class="daily-note">${noteText}</p>` : '';
  return `${note}${quizBodyHtml(question, { bridgeMode: false, bridge: 0, segments: BRIDGE_SEGMENTS })}`;
}

/** Which feedback line a correct answer gets: the coins line when the run
 * pays, the next-time line only after two or more misses, else plain praise
 * (a no-coins replay run still praises a first-try answer as first-try). */
export function dailyQuizFeedbackKey(
  coins: number,
  wrongCount: number,
): 'correctPaid' | 'correctNoCoins' | 'correctNoReward' {
  if (coins > 0) return 'correctPaid';
  return wrongCount >= 2 ? 'correctNoReward' : 'correctNoCoins';
}

/**
 * Wires the item's buttons inside the open dialog. Returns the outcome of the item left
 * unfinished (wrong answers only), for the run's leave path — null when nothing to record.
 */
export function mountQuizItem(
  question: Question,
  isLast: boolean,
  cb: DailyQuizCallbacks,
): () => QuestionOutcome | null {
  const startedAt = performance.now();
  const wrongAnswers: number[] = [];
  let hintLevel = 0;
  let answered = false;
  const outcome = (correct: boolean): QuestionOutcome => ({
    factKey: question.factKey,
    ms: Math.round(performance.now() - startedAt),
    correct,
    firstTry: wrongAnswers.length === 0,
    usedHint: hintLevel > 0,
    wrongAnswers: [...wrongAnswers],
    // R289: every wrong here is a pushed number, so the miss count is the
    // wrong-answers count.
    missCount: wrongAnswers.length,
    seenFingerprint: tableQuestionFingerprint(question),
  });

  const renderHint = () => {
    const area = byId('hint-area');
    area.hidden = false;
    showHintHtml(area, dailyQuizHintHtml(question, hintLevel));
    if (hintExhausted(question, hintLevel, 3)) lockHintButton();
  };
  const feedback = (text: string, tone: 'success' | 'gentle') => {
    const el = byId('feedback');
    setExpressionText(el, text);
    el.className = `feedback ${tone}`;
  };

  const leave = document.createElement('button');
  leave.type = 'button';
  leave.className = 'text-button daily-leave';
  leave.textContent = td('leave');
  leave.onclick = () => cb.onLeave();
  for (const button of document.querySelectorAll<HTMLButtonElement>('.answers .answer')) {
    button.onclick = () => {
      if (answered || button.disabled) return;
      const value = Number(button.dataset.value);
      if (value === question.answer) {
        answered = true;
        for (const b of document.querySelectorAll<HTMLButtonElement>('.answers .answer'))
          b.disabled = true;
        button.classList.add('correct');
        // The feedback and the pop show the tiered reward actually paid —
        // 2 coins on a second try, and no amount at the zero tier. The line
        // itself follows the misses, not the coins: a no-coins replay run
        // still praises a first-try answer. The same questionReward the
        // practice run pays from, so the pop and the wallet agree.
        const reward = questionReward(outcome(true), {
          xp: 0,
          coins: COINS_PER_CORRECT,
        });
        const paidKey = question.factKey.startsWith('div:') ? 'correctDiv' : 'correctMul';
        const feedbackKey = dailyQuizFeedbackKey(reward.coins, wrongAnswers.length);
        feedback(
          td(feedbackKey === 'correctPaid' ? paidKey : feedbackKey, {
            solved: tableQuestionSolved(question),
            coins: reward.coins,
          }),
          'success',
        );
        if (reward.coins > 0) {
          appendRewardPopOn(button, (pop) => {
            pop.textContent = coinsPopText(reward.coins);
          });
        }
        byId('next-question').hidden = false;
        byId('next-question').textContent = isLast ? td('seeResult') : td('next');
        byId('hint').hidden = true;
        // Nothing left to stop on the last item: the leave button goes, but keeps
        // its place so the frame does not move.
        if (isLast) leave.style.visibility = 'hidden';
        gameState.audio.correct();
        cb.onAnswered(outcome(true));
      } else {
        wrongAnswers.push(value);
        hintLevel = Math.min(3, hintLevel + 1);
        button.classList.add('incorrect');
        button.disabled = true;
        feedback(td('wrong'), 'gentle');
        renderHint();
        gameState.audio.hint();
      }
    };
  }
  byId('hint').onclick = () => {
    hintLevel = Math.min(3, hintLevel + 1);
    renderHint();
  };
  byId('next-question').onclick = () => cb.onNext();
  byId('dialog-content').append(leave);
  return () => (!answered && wrongAnswers.length > 0 ? outcome(false) : null);
}
