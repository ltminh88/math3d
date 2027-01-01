import './step-kit.css';
import './step-without-words.css';
import './wrong-picks.css';
import {
  isStepAnswerCorrect,
  playableSteps,
  type StepAnswer,
} from '../../reasoning/reasoning-step-answers';
import { renderPrompt as renderReasoningPrompt } from '../../reasoning/reasoning-strings';
import type { PromptRef, ReasoningItem, ReasoningStep } from '../../reasoning/reasoning-types';
import { announce } from './aria-announcer';
import { setExpressionText } from './expression-spans';
import { pressedPlace, restAfterStepChange } from './next-step-rests';
import { fillNextBlank } from './pattern-story-blanks';
import { answerText, spokenAnswerText } from './step-answer-text';
import { createStepWidget, type StepWidget } from './step-card-widget';
import { forgetStep, revealStep } from './step-scroll';
import { tk } from './ui-kit-strings';

export interface StepAnswerEvent {
  stepIndex: number;
  correct: boolean;
  answer: StepAnswer;
}

export interface StepCardOptions {
  /** Every try, right or wrong (the host counts misses, offers hints, decides when to reveal). */
  onAnswer?: (event: StepAnswerEvent) => void;
  /** All steps answered. */
  onComplete: () => void;
  /** Prompt text for the item's family (geometry/measurement pass their own); reasoning by default. */
  render?: (prompt: PromptRef) => string;
  /** The owner's lifetime (the level's disposer signal), passed on to the number pad. */
  signal?: AbortSignal;
}

export interface StepCard {
  element: HTMLElement;
  currentStep(): number;
  /** Shows the right answer of the current step and moves on (after too many misses). */
  reveal(): void;
  destroy(): void;
}

/**
 * A reasoning item as a story plus a chain of steps; only the current step takes input. Every
 * step is answered by tapping (number pad, choices, toggles + Xong, Đúng/Sai); keys are optional.
 */
export function createStepCard(
  item: ReasoningItem,
  options: StepCardOptions,
  doc: Document = document,
): StepCard {
  const renderPrompt = options.render ?? renderReasoningPrompt;
  const steps = playableSteps(item);
  let index = 0;
  let widget: StepWidget | null = null;
  const element = doc.createElement('section');
  element.className = 'kit-step-card';
  // How long the card will get, known before its first answer: sheets give long ones wider lines.
  element.setAttribute('data-steps', String(steps.length));
  const story = doc.createElement('p');
  story.className = 'kit-step-card__story';
  let storyText = renderPrompt(item.story);
  setExpressionText(story, storyText, doc);
  const list = doc.createElement('ol');
  list.className = 'kit-step-card__steps';
  list.setAttribute('aria-label', tk('steps'));
  element.append(story, list);
  // Asked on the way down: a right answer changes the step before the click comes back up.
  let pressed: DOMRect | null = null;
  const notePressed = (event: MouseEvent): void => {
    pressed = pressedPlace(event);
  };
  element.addEventListener('click', notePressed, true);

  function finishStep(): void {
    // The host may already have finished the card inside onAnswer (the reasoning
    // panel reveals every remaining step when the last one is answered right),
    // so submit() can reach here with no step left — that second finish is a no-op.
    if (index >= steps.length) return;
    const step = steps[index] as ReasoningStep;
    const row = list.lastElementChild as HTMLElement;
    // A settling widget stays showing the answer; the rest are taken away.
    if (widget?.settle) widget.settle();
    else widget?.destroy();
    widget = null;
    row.classList.add('kit-step--done');
    const done = doc.createElement('span');
    done.className = 'kit-step__answer';
    if ((step.kind === 'choice' || step.kind === 'multi') && step.inText) {
      // The whole sentence stands with the right word bold and underlined; a screen
      // reader hears that word alone, here and in the announcement below.
      done.setAttribute('aria-label', `✓ ${spokenAnswerText(step, renderPrompt)}`);
      const seen = doc.createElement('span');
      seen.setAttribute('aria-hidden', 'true');
      seen.appendChild(doc.createTextNode('✓\u00a0'));
      for (const piece of step.inText) {
        if (typeof piece !== 'number') {
          seen.appendChild(doc.createTextNode(piece));
          continue;
        }
        const option = step.options[piece];
        const text = renderPrompt(option?.label as PromptRef);
        if (option?.correct) {
          const word = doc.createElement('strong');
          word.className = 'kit-step__answer-word';
          word.textContent = text;
          seen.appendChild(word);
        } else seen.appendChild(doc.createTextNode(text));
      }
      done.appendChild(seen);
    } else setExpressionText(done, answerText(step, renderPrompt), doc, '✓\u00a0');
    row.appendChild(done);
    if (item.skillId.startsWith('pattern-')) {
      storyText = fillNextBlank(storyText, step);
      setExpressionText(story, storyText, doc);
    }
    announce(tk('stepDone', { answer: spokenAnswerText(step, renderPrompt) }), doc);
    index += 1;
    if (index < steps.length) showStep();
    else options.onComplete();
  }

  function submit(answer: StepAnswer): void {
    const correct = isStepAnswerCorrect(steps[index] as ReasoningStep, answer);
    options.onAnswer?.({ stepIndex: index, correct, answer });
    if (correct) finishStep();
    else {
      // A double tap on the wrong answer is one miss: the place just pressed
      // rests a moment, as it does when a right answer moves to the next step.
      if (widget) restAfterStepChange(widget.element, pressed);
      announce(tk('tryAgain'), doc);
      // The feedback line that just appeared shrinks the steps area, so
      // the current step may hang below its edge again (the hint opening
      // later is caught by the area's resize watch in step-scroll).
      const row = list.lastElementChild as HTMLElement | null;
      if (row) revealStep(row);
    }
  }

  function showStep(): void {
    const step = steps[index] as ReasoningStep;
    const row = doc.createElement('li');
    // Its own number: a sheet that lays done steps out as flex rows, or folds them,
    // takes them out of the list's count, and the step in hand would read "1." again.
    row.value = index + 1;
    row.className = `kit-step kit-step--${step.kind}`;
    const prompt = doc.createElement('p');
    prompt.className = 'kit-step__prompt';
    const asked = renderPrompt(step.prompt);
    setExpressionText(prompt, asked, doc);
    if (asked) row.appendChild(prompt);
    else row.classList.add('kit-step--without-words');
    if (step.kind === 'verdict') {
      const statement = doc.createElement('p');
      statement.className = 'kit-step__statement';
      setExpressionText(statement, renderPrompt(step.statement), doc);
      row.appendChild(statement);
    }
    widget = createStepWidget(
      step,
      { renderPrompt, signal: options.signal, currentStep: () => index, submit },
      doc,
    );
    row.appendChild(widget.element);
    list.appendChild(row);
    if (index > 0) restAfterStepChange(widget.element, pressed);
    // The new step can land below the steps area's edge on short landscape
    // frames; bring it into sight inside that area (a no-op when it
    // already shows, and for the first step, not attached yet). Fresh, so
    // a step much taller than the area aligns its prompt, not its bottom.
    revealStep(row, false, true);
  }

  showStep();
  // Rotation resizes the steps area; reveal the current step then too.
  // The first step is not attached yet when it is shown, so without this
  // a card opened upright and turned sideways would never be watched.
  const view = doc.defaultView;
  const onResize = (): void => {
    const row = list.lastElementChild as HTMLElement | null;
    if (row) revealStep(row, true);
  };
  // Listens from its first frame on: before it a slow device may still tell of the turn under
  // the question before, and this one starts at its top.
  const firstFrame = view?.requestAnimationFrame(() => view.addEventListener('resize', onResize));
  return {
    element,
    currentStep: () => index,
    reveal: () => {
      if (index < steps.length) finishStep();
    },
    destroy: () => {
      if (firstFrame) view?.cancelAnimationFrame(firstFrame);
      view?.removeEventListener('resize', onResize);
      const row = list.lastElementChild as HTMLElement | null;
      if (row) forgetStep(row);
      widget?.destroy();
      element.remove();
    },
  };
}
