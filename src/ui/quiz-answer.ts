// Quiz answer handling: tiered rewards (R285/R286: full / half / none by wrong
// picks; the bridge segment still builds on any eventual correct answer),
// combo, feedback, the hint ladder (0..3; a wrong answer also climbs one rung) and the floating
// reward pop. Word problems (phase 04) earn the same tiered reward and plank, with their own text. Each finished question goes to the Leitner recorder (progress-sync.ts).
import { Vector3 } from 'three';
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { levelForXp } from '../game/xp-levels';
import { translateLongText, translateText } from '../i18n/legacy-translator';
import { questionReward } from '../learning/scoring';
import { hintExhausted, hintText } from '../quiz/hint-text';
import type { Question } from '../quiz/question-types';
import {
  BRIDGE_SEGMENTS_PER_CORRECT,
  COMBO_SHOWN_FROM,
  CORRECT_ANSWER_REWARD,
  NO_REWARD,
} from '../quiz/quiz-rewards';
import { tableQuestionFingerprint, tableQuestionSolved } from '../quiz/table-question-forms';
import { gameState, getWorld } from './game-state';
import { refreshHud } from './hud';
import { byId, icon } from './icons';
import { flushProgress, recordQuizQuestion } from './progress-sync';
import { tq } from './quiz-answer-strings';
import { wordProblemCorrect, wordProblemHint, wordProblemWrong } from './quiz-word-problem-strings';
import { bump, showToast } from './toast-and-persist';

/** Rungs on the hint ladder; once the last is up the hint button closes instead of repeating it. */
export const HINT_RUNGS = 3;

/** Shows the hint text for the current rung plus the a×b stone groups (word problems: text). */
export function renderHint(): void {
  const question = gameState.question;
  if (!question) return;
  const area = byId('hint-area');
  area.hidden = false;
  if (hintExhausted(question, gameState.hintLevel, HINT_RUNGS)) lockHintButton();
  if (question.word) {
    const p = document.createElement('p');
    p.textContent = wordProblemHint(question, gameState.hintLevel);
    area.replaceChildren(p);
    return;
  }
  area.innerHTML = translateLongText(
    `<p>${hintText(question, gameState.hintLevel)}</p>${stoneGroupsHtml(question)}`,
  );
}

export function lockHintButton(): void {
  const button = byId<HTMLButtonElement>('hint');
  button.disabled = true;
  button.innerHTML = `${icon('help')} ${tq('hintsUsedUp')}`;
}

/**
 * The a×b stone groups shown under a hint. Hidden for the two new
 * forms — the stones are the fact's own expression, so they would point
 * straight at the answer (one of the which-fact choices; the compare-sign
 * result). Their hint text guides the computation instead.
 */
function stoneGroupsHtml(question: NonNullable<typeof gameState.question>): string {
  if (question.form === 'which-fact' || question.form === 'compare-sign') return '';
  return `<div class="stone-groups" aria-label="${question.a} nhóm, mỗi nhóm có ${question.b} viên đá">${Array.from(
    { length: question.a },
    () => `<div class="stone-group">${'<i></i>'.repeat(question.b)}</div>`,
  ).join('')}</div>`;
}

function showRewardPop(button: HTMLElement, reward: { xp: number; coins: number }): void {
  const pop = document.createElement('b');
  pop.className = 'reward-pop';
  pop.textContent = `+${reward.xp} XP · +${reward.coins}`;
  pop.insertAdjacentHTML('beforeend', icon('coin'));
  button.append(pop);
  pop.addEventListener('animationend', () => pop.remove());
}

function nextButtonLabel(): string {
  const bridgeMode = gameState.quizMode === 'bridge';
  if (bridgeMode && gameState.progress.bridge === BRIDGE_SEGMENTS) return 'Khám phá bên kia cầu!';
  return bridgeMode ? 'Xây đoạn cầu tiếp theo' : 'Thử thêm một câu';
}

function onCorrect(
  question: Question,
  button: HTMLButtonElement,
  reward: { xp: number; coins: number },
): void {
  const progress = gameState.progress;
  const world = getWorld();
  gameState.answered = true;
  const levelBefore = levelForXp(progress.xp);
  progress.xp += reward.xp;
  progress.coins += reward.coins;
  if (gameState.quizMode === 'bridge') {
    progress.bridge = Math.min(BRIDGE_SEGMENTS, progress.bridge + BRIDGE_SEGMENTS_PER_CORRECT);
    world.setBridge(progress.bridge, true);
  }
  for (const answer of document.querySelectorAll<HTMLButtonElement>('.answer')) {
    answer.disabled = true;
  }
  button.classList.add('correct');
  // R285/R286: the pop shows the reward actually paid — nothing at the zero tier.
  if (reward.xp > 0 || reward.coins > 0) showRewardPop(button, reward);
  byId('feedback').className = 'feedback success';
  const comboTail = progress.combo >= COMBO_SHOWN_FROM ? ` · Combo ${progress.combo}!` : '';
  const noReward = reward.xp === 0 && reward.coins === 0;
  byId('feedback').textContent = question.word
    ? wordProblemCorrect(question, comboTail, reward)
    : noReward
      ? `${translateLongText(`✓ Chính xác! ${tableQuestionSolved(question)}. `)}${tq('noRewardPraise')}${comboTail}`
      : translateLongText(
          `✓ Chính xác! ${tableQuestionSolved(question)}. +${reward.xp} XP · +${reward.coins} xu${comboTail}`,
        );
  byId('next-question').hidden = false;
  byId('next-question').innerHTML = translateLongText(`${nextButtonLabel()} ${icon('arrow')}`);
  byId('hint').hidden = true;
  gameState.audio.correct();
  world.burst(world.player.position.clone().add(new Vector3(0, 1, 0)));
  bump('wallet');
  bump('xp-fill');
  if (levelForXp(progress.xp) > levelBefore) {
    gameState.audio.celebrate();
    showToast(`Bạn đã đạt cấp ${levelForXp(progress.xp)}. Thật tuyệt vời!`);
  }
  byId('next-question').focus();
}

function onWrong(question: Question, button: HTMLButtonElement): void {
  gameState.hintLevel = Math.min(HINT_RUNGS, gameState.hintLevel + 1);
  button.classList.add('incorrect');
  button.disabled = true;
  byId('feedback').className = 'feedback gentle';
  byId('feedback').textContent = question.word
    ? wordProblemWrong()
    : translateText('↻ Chưa đúng rồi. Mình cùng đếm lại nhé!');
  renderHint();
  gameState.audio.hint();
}

/** Handles a click on an answer button (ignored once answered or for disabled buttons). */
export function answerQuestion(value: number, button: HTMLButtonElement): void {
  const question = gameState.question;
  if (!question || gameState.answered || button.disabled) return;
  gameState.audio.unlock();
  const correct = value === question.answer;
  gameState.progress.combo = correct ? gameState.progress.combo + 1 : 0;
  gameState.questionStartedAt = performance.now();
  if (correct) {
    // R285/R286 + R289: one tiered reward for the wallet (optimistic), the
    // pop, the feedback and the committed batch — they must agree. The
    // bridge's frozen full pays 10 XP first-try whether or not a hint was
    // used (R286 tier table), so usedHint is false here; a wrong pick
    // always climbs the hint ladder, so the half tier never halves a
    // hinted amount twice.
    const reward = questionReward(
      {
        correct: true,
        firstTry: gameState.wrongAnswers.length === 0,
        usedHint: false,
        wrongAnswers: gameState.wrongAnswers,
        missCount: gameState.wrongAnswers.length,
      },
      CORRECT_ANSWER_REWARD,
    );
    onCorrect(question, button, reward);
    recordQuizQuestion(questionOutcome(question, true), reward);
  } else {
    gameState.wrongAnswers.push(value);
    onWrong(question, button);
  }
  refreshHud();
}

function questionOutcome(question: Question, correct: boolean) {
  return {
    factKey: question.factKey,
    ms: performance.now() - gameState.questionShownAt,
    correct,
    firstTry: gameState.wrongAnswers.length === 0,
    usedHint: gameState.hintLevel > 0,
    wrongAnswers: [...gameState.wrongAnswers],
    // R289: every wrong here is a pushed number, so the miss count is the
    // wrong-answers count.
    missCount: gameState.wrongAnswers.length,
    seenFingerprint: tableQuestionFingerprint(question),
  };
}

/**
 * Quiz dialog closed: a question left after wrong answers counts as missed (no reward), then the
 * pending answer batch is committed.
 */
export function finishQuizOnClose(): void {
  const question = gameState.question;
  if (question && !gameState.answered && gameState.wrongAnswers.length > 0) {
    recordQuizQuestion(questionOutcome(question, false), NO_REWARD);
  }
  void flushProgress();
}
