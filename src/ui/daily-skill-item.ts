// One daily-practice `sk:` item in the shared dialog (phase 11): the same step kit and the
// same step/hint flow as the levels (ReasoningRoundFlow), so steps and hints behave exactly
// as the child knows them. A solved item pays +5 coins, no XP; a revealed one pays nothing.

import { isGrade1Skill } from '../grade1/grade1-item-for-skill';
import { questionAloud, stepAloud } from '../grade1/question-aloud';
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
import { gameState } from './game-state';
import { byId } from './icons';
import { announce } from './kit/aria-announcer';
import { setExpressionText } from './kit/expression-spans';
import { mountQuestionSpeaker } from './kit/question-speaker';
import { createStepCard } from './kit/step-card';

export { skillPlan } from './skill-item-plan';

export interface DailySkillCallbacks {
  /** The item is finished (solved or revealed): record it and pay the per-answer coins. */
  onAnswered(outcome: QuestionOutcome): void;
  /** The child asked for the next item (or the results, on the last one). */
  onNext(): void;
  /** The child left mid-item (unfinished: nothing is recorded for it). */
  onLeave(): void;
}

/** Body HTML for the item: an already-counted note, the badge, the scene picture host, and the step-card host. */
export function skillItemHtml(
  index: number,
  total: number,
  noteText: string | null,
  badge = `🧠 ${trr('badge')}`,
): string {
  const note = noteText ? `<p class="daily-note">${noteText}</p>` : '';
  return `${note}<div class="dialog-eyebrow">${td('itemOf', { n: index + 1, total }).toUpperCase()}</div><p class="daily-badge">${badge}</p><div class="daily-scene"></div><div class="daily-steps"></div><div class="daily-hint-area" hidden></div><p class="feedback" role="status"></p><div class="daily-footer"><button type="button" class="secondary daily-hint">💡 ${trr('hint')}</button><button type="button" class="text-button daily-leave">${td('leave')}</button></div><button type="button" class="primary wide daily-next" hidden></button>`;
}

/** Mounts the step card and wires hint / next / leave inside the open dialog. */
export function mountSkillItem(
  plan: ReasoningRoundPlan,
  isLast: boolean,
  signal: AbortSignal,
  cb: DailySkillCallbacks,
): { destroy(): void } {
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
  /** A grade-1 child hears the remark too, praise aside, and then what the next step asks. */
  const say = (text: string, tone: 'success' | 'gentle' | '', nextStep?: number) => {
    setExpressionText(feedbackEl, text);
    feedbackEl.className = `feedback ${tone}`.trim();
    announce(text);
    if (!speaker) return;
    const asked = nextStep === undefined ? '' : stepAloud(plan.item, nextStep);
    speaker.say(tone === 'success' ? asked : `${text} ${asked}`);
  };

  /** A new step: the hint on show spoke of the last one, so it goes; the button is back. */
  const clearHint = (): void => {
    hintArea.hidden = true;
    hintButton.classList.remove('offer');
    hintButton.disabled = !flow.canHint;
  };

  const finish = (outcome: QuestionOutcome, solved: boolean): void => {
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
        const explanation = wrongAnswerFeedback({
          skillId: plan.skillId,
          tier: plan.tier,
          item: plan.item,
          stepIndex: event.stepIndex,
          answer: event.answer,
          missNumber: flow.hint.wrongAttempts,
        });
        say(explanation ?? plainWrongSentence(hintArea), 'gentle');
        hintButton.classList.toggle('offer', flow.canHint);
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
  const forGrade1 = isGrade1Skill(plan.skillId);
  if (forGrade1) stepsHost.classList.add('daily-steps--grade1');
  const speaker = forGrade1
    ? mountQuestionSpeaker(card.element, {
        question: () => questionAloud(plan.item, card.currentStep()),
        signal,
      })
    : null;
  const story = card.element.querySelector<HTMLElement>('.kit-step-card__story');
  if (story) picture.caption(story);

  const hint = () => {
    if (!flow.canHint) return;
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
  announce(`${forGrade1 ? '' : trr('badge')} ${story?.textContent ?? ''}`.trim());
  return {
    destroy: () => {
      speaker?.stop();
      card.destroy();
    },
  };
}
