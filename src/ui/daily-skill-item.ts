// One daily-practice `sk:` item in the shared dialog (phase 11): the same step kit and the
// same step/hint flow as the levels (ReasoningRoundFlow), so steps and hints behave exactly
// as the child knows them. A solved item pays +5 coins, no XP; a revealed one pays nothing.

import { skillKey } from '../learning/fact-key';
import { dailyRewardPopText } from '../learning/scoring';
import type { Rng } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import { skillTierOf } from '../learning/skill-tiers';
import { ReasoningRoundFlow } from '../levels/shared/reasoning-round-flow';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import { trr } from '../levels/shared/reasoning-round-strings';
import { appendRewardPopOn } from '../levels/shared/reward-pop';
import {
  dropHintOffer,
  plainWrongSentence,
  wrongAnswerFeedback,
} from '../levels/shared/wrong-answer-feedback';
import { renderPromptFor } from '../practice/family-prompt-registry';
import { familyOfSkill } from '../practice/item-for-skill';
import { drawRunItem } from '../practice/run-item-draw';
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
import { createStepCard } from './kit/step-card';

export interface DailySkillCallbacks {
  /** The item is finished (solved or revealed): record it and pay the per-answer coins. */
  onAnswered(outcome: QuestionOutcome): void;
  /** The child asked for the next item (or the results, on the last one). */
  onNext(): void;
  /** The child left mid-item (unfinished: nothing is recorded for it). */
  onLeave(): void;
}

/**
 * The step-kit's plan for one learned skill: its tier comes from the Leitner box.
 * Draws fresh (anti-repeat Phase 3): the candidate avoids
 * the skill's `seen` list, the previous run of this lesson / daily, and the
 * fingerprints already shown this run (drawRunItem).
 */
export function skillPlan(
  skillId: string,
  box: number,
  rng: Rng,
  seen: readonly number[] = [],
  shownThisRun: readonly number[] = [],
  previousRun: readonly number[] = [],
): ReasoningRoundPlan {
  const tier = skillTierOf({ box });
  return {
    skillId,
    tier,
    factKey: skillKey(skillId),
    item: drawRunItem(skillId, rng, tier, seen, previousRun, shownThisRun),
  };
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
  const say = (text: string, tone: 'success' | 'gentle' | '') => {
    setExpressionText(feedbackEl, text);
    feedbackEl.className = `feedback ${tone}`.trim();
    announce(text);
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
    if (solved) {
      gameState.audio.correct();
    } else gameState.audio.hint();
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

  // The step card renders the item's story/steps through its family's prompt
  // renderer from the registry (reasoning by default). Without this, prompts
  // show as raw keys ("reasoning.rulerCm", "numbers.askNumber").
  const render = renderPromptFor(familyOfSkill(plan.skillId));
  const card = createStepCard(plan.item, {
    render,
    onAnswer: (event) => {
      const result = flow.answer(event);
      if (result.verdict === 'step') {
        picture.after(event.stepIndex + 1);
        clearHint();
        say(trr('stepRight'), 'success');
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
        say(trr('revealed'), 'gentle');
        gameState.audio.hint();
      }
    },
    onComplete: () => {},
    signal,
  });
  stepsHost.append(card.element);
  const story = card.element.querySelector<HTMLElement>('.kit-step-card__story');
  if (story) picture.caption(story);

  const hint = () => {
    if (!flow.canHint) return;
    hintArea.hidden = false;
    setExpressionText(hintArea, flow.takeHint());
    dropHintOffer(feedbackEl);
    hintButton.classList.remove('offer');
    hintButton.disabled = !flow.canHint;
    gameState.audio.hint();
    announce(hintArea.textContent);
  };
  hintButton.addEventListener('click', hint);
  nextButton.addEventListener('click', () => cb.onNext());
  leaveButton.addEventListener('click', () => cb.onLeave());
  announce(`${trr('badge')} ${story?.textContent ?? ''}`);
  return { destroy: () => card.destroy() };
}
