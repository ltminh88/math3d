// One daily-practice `sk:` item in the shared dialog (phase 11): the same step kit and the
// same step/hint flow as the levels (ReasoningRoundFlow), so steps and hints behave exactly
// as the child knows them. A solved item pays +5 coins, no XP; a revealed one pays nothing.

import { dailyRewardPopText } from '../learning/scoring';
import type { QuestionOutcome } from '../learning/session-recorder';
import { ReasoningRoundFlow } from '../levels/shared/reasoning-round-flow';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import { trr } from '../levels/shared/reasoning-round-strings';
import { appendRewardPopOn } from '../levels/shared/reward-pop';
import {
  dropHintOffer,
  plainWrongSentence,
  wrongAnswerFeedback,
} from '../levels/shared/wrong-answer-feedback';
import { showWordsToRead } from '../levels/viet1/viet1-word-line';
import { answersAre } from '../levels/viet3/answers-are';
import { wordsForSkill } from '../practice/words-for-skill';
import '../styles/dialog-scene.css';
import '../styles/dialog-scene-market.css';
import '../styles/dialog-scene-numbers.css';
import '../styles/dialog-scene-scale.css';
import '../styles/picture-labels-workshop.css';
import '../styles/picture-labels-scenes.css';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { mountItemPicture } from './daily-item-picture';
import { td } from './daily-practice-strings';
import { dailyItemSpoken, dailyStepAloud, mountDailySpeaker } from './daily-skill-voice';
import { gameState } from './game-state';
import { byId } from './icons';
import { announce } from './kit/aria-announcer';
import { setExpressionText } from './kit/expression-spans';
import { createStepCard } from './kit/step-card';

export { skillItemHtml } from './daily-skill-item-html';
export { skillPlan } from './skill-item-plan';

export interface DailySkillCallbacks {
  /** The item is finished (solved or revealed): record it and pay the per-answer coins. */
  onAnswered(outcome: QuestionOutcome): void;
  /** The child asked for the next item (or the results, on the last one). */
  onNext(): void;
  /** The child left mid-item (unfinished: nothing is recorded for it). */
  onLeave(): void;
}

/** Mounts the step card and wires hint / next / leave inside the open dialog. */
export function mountSkillItem(
  plan: ReasoningRoundPlan,
  isLast: boolean,
  signal: AbortSignal,
  cb: DailySkillCallbacks,
  options?: { exam?: boolean },
): { destroy(): void } {
  const exam = options?.exam === true;
  const flow = new ReasoningRoundFlow(plan, () => performance.now());
  const root = byId('dialog-content');
  const sceneHost = root.querySelector('.daily-scene') as HTMLElement;
  // The picture goes above the steps; the plan item carries its scene when it has one.
  const picture = mountItemPicture(sceneHost, plan.item);
  const stepsHost = root.querySelector('.daily-steps') as HTMLElement;
  const hintArea = root.querySelector('.daily-hint-area') as HTMLElement;
  const feedbackEl = root.querySelector('.feedback') as HTMLElement;
  const hintButton = root.querySelector('.daily-hint') as HTMLButtonElement;
  const nextButton = root.querySelector('.daily-next') as HTMLButtonElement;
  const leaveButton = root.querySelector('.daily-leave') as HTMLButtonElement;
  if (exam) hintButton.disabled = true;
  /** A grade-1 child hears the remark too, praise aside, and then what the next step asks. */
  const say = (text: string, tone: 'success' | 'gentle' | '', nextStep?: number) => {
    setExpressionText(feedbackEl, text);
    feedbackEl.className = `feedback ${tone}`.trim();
    announce(text);
    if (!speaker) return;
    const asked = nextStep === undefined ? '' : dailyStepAloud(plan.skillId, plan.item, nextStep);
    speaker.say(tone === 'success' ? asked : `${text} ${asked}`);
  };

  /** A new step: the hint on show spoke of the last one, so it goes; the button is back. */
  const clearHint = (): void => {
    hintArea.hidden = true;
    hintButton.classList.remove('offer');
    hintButton.disabled = exam || !flow.canHint;
  };

  const finish = (rawOutcome: QuestionOutcome, solved: boolean): void => {
    // An exam answer pays nothing: stamp it here, before the wallet
    // (onAnswered) and the "+coins" pop below read it, so they agree.
    const outcome = exam ? { ...rawOutcome, rewardPolicy: 'praise-only' as const } : rawOutcome;
    const steps = playableSteps(plan.item).length;
    while (card.currentStep() < steps) card.reveal();
    picture.after(steps);
    hintButton.disabled = true;
    // Last item done: nothing to stop; hidden in place so the frame stays put.
    if (isLast) leaveButton.style.visibility = 'hidden';
    cb.onAnswered(outcome);
    say(trr(solved ? 'correct' : 'revealed'), solved ? 'success' : 'gentle');
    if (solved) gameState.audio.correct();
    else gameState.audio.hint();
    nextButton.hidden = false;
    nextButton.textContent = isLast ? td('seeResult') : td('next');
    if (solved) {
      // R289/R290: the pop shows the coins actually paid — 2 on a second
      // try, nothing at the zero tier. dailyRewardPopText (scoring.ts) is
      // the same questionReward the practice run pays from, so the pop and
      // the wallet agree. It must be appended AFTER the label above:
      // setting textContent wipes every child.
      const popText = dailyRewardPopText(outcome);
      if (popText !== null) {
        appendRewardPopOn(nextButton, (pop) => {
          pop.textContent = popText;
        });
      }
    }
    nextButton.focus({ preventScroll: true });
  };

  // The step card renders the item's story/steps in the skill's own words. Without this,
  // prompts show as raw keys ("reasoning.rulerCm", "numbers.askNumber").
  const render = wordsForSkill(plan.skillId);
  const card = createStepCard(plan.item, {
    render,
    onAnswer: (event) => {
      const result = flow.answer(event);
      if (result.verdict === 'step') {
        picture.after(event.stepIndex + 1);
        clearHint();
        say(trr('stepRight'), 'success', event.stepIndex + 1);
        gameState.audio.tone(698, 0.12);
      } else if (result.verdict === 'wrong') {
        // R35: a per-skill explanation when the mistake is recognised; otherwise the
        // generic sentence. flow.answer already counted this miss, so wrongAttempts
        // is 1 on the first miss and 2 on the second. The explanation never states
        // the answer (the second miss leads to it only once the reviewer answers Q1).
        const explanation = exam
          ? null
          : wrongAnswerFeedback({
              skillId: plan.skillId,
              tier: plan.tier,
              item: plan.item,
              stepIndex: event.stepIndex,
              answer: event.answer,
              missNumber: flow.hint.wrongAttempts,
            });
        say(explanation ?? (exam ? trr('wrongUnderHint') : plainWrongSentence(hintArea)), 'gentle');
        hintButton.classList.toggle('offer', !exam && flow.canHint);
        gameState.audio.hint();
      } else if (result.outcome) finish(result.outcome, result.outcome.correct);
      else if (result.verdict === 'revealed') {
        card.reveal();
        picture.after(event.stepIndex + 1);
        clearHint();
        say(trr('revealed'), 'gentle', event.stepIndex + 1);
        gameState.audio.hint();
      }
    },
    onComplete: () => {},
    signal,
  });
  stepsHost.append(card.element);
  const spoken = dailyItemSpoken(plan.skillId);
  if (spoken) stepsHost.classList.add('daily-steps--grade1');
  const vietnamese = plan.skillId.startsWith('viet1-');
  if (vietnamese) stepsHost.classList.add('daily-steps--viet1');
  if (plan.skillId.startsWith('viet3-')) {
    stepsHost.classList.add('daily-steps--viet3');
    card.element.dataset.answers = answersAre(card.element);
  }
  const speaker = mountDailySpeaker(
    plan.skillId,
    plan.item,
    card.element,
    () => card.currentStep(),
    signal,
  );
  const story = card.element.querySelector<HTMLElement>('.kit-step-card__story');
  if (vietnamese) showWordsToRead(card.element, (plan.item as { kind?: string }).kind);
  if (story) picture.caption(story);

  const hint = () => {
    if (exam || !flow.canHint) return;
    hintArea.hidden = false;
    setExpressionText(hintArea, flow.takeHint());
    picture.hint?.(flow.hint.rung);
    dropHintOffer(feedbackEl);
    hintButton.classList.remove('offer');
    hintButton.disabled = !flow.canHint;
    gameState.audio.hint();
    announce(hintArea.textContent);
    speaker?.say(hintArea.textContent);
  };
  hintButton.addEventListener('click', hint);
  nextButton.addEventListener('click', () => {
    speaker?.stop(); // The results come up while the last question is still mounted.
    cb.onNext();
  });
  leaveButton.addEventListener('click', () => cb.onLeave());
  announce(`${spoken ? '' : trr('badge')} ${story?.textContent ?? ''}`.trim());
  return {
    destroy: () => {
      speaker?.stop();
      card.destroy();
    },
  };
}
