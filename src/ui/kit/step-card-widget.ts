// The input widget for one step of a step card, picked by the step's kind: number
// pad, choices, Đúng/Sai, clock, tap-order, tap-match or toggles + Xong. An order step
// with rows is build-a-syllable. The card
// keeps the step chain and checks every answer the widget submits.

import { shapeInAButton } from '../../grade1/pictures/shape-in-a-button';
import {
  firstMisplacedTile,
  type StepAnswer,
  wrongPairs,
} from '../../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { createBuildSyllableStep } from './build-syllable-step';
import { createChoiceButtons } from './choice-buttons';
import { createClockSetter } from './clock-setter';
import { createInlineWordChoice } from './inline-word-choice';
import { createMultiSelectButtons } from './multi-select-buttons';
import { createNumberPad } from './number-pad';
import { createTapMatchStep } from './tap-match-step';
import { createTapOrderStep } from './tap-order-step';
import { createVerdictButtons } from './verdict-buttons';

export interface StepWidget {
  element: HTMLElement;
  destroy(): void;
  /** The step is settled and this widget stays on the card showing the answer, buttons gone. */
  settle?: () => void;
}

export interface StepWidgetHost {
  renderPrompt: (prompt: PromptRef) => string;
  /** The owner's lifetime, passed on to the number pad. */
  signal?: AbortSignal;
  /** The card's live step index: a submit that leaves it unchanged was wrong. */
  currentStep(): number;
  submit(answer: StepAnswer): void;
}

export function createStepWidget(
  step: ReasoningStep,
  host: StepWidgetHost,
  doc: Document,
): StepWidget {
  const { renderPrompt, submit } = host;
  const choices = (s: ReasoningStep) =>
    s.kind === 'choice' || s.kind === 'multi'
      ? s.options.map((o, place) => ({
          id: o.id,
          label: renderPrompt(o.label),
          ...(o.drawing ? { face: shapeInAButton(o.drawing, place) } : {}),
        }))
      : [];
  if (step.kind === 'number') {
    const pad = createNumberPad(
      {
        activeInput: true,
        // Fixed 6 (enough for 100 000, the game's number ceiling) — never
        // derived from the answer's length: that would leak how many digits
        // the answer has. (The default 3 once cut "1000" to "100".)
        maxDigits: 6,
        signal: host.signal,
        onSubmit: (value) => {
          const before = host.currentStep();
          submit(value);
          if (host.currentStep() === before) pad.markTried(value);
          else pad.clear();
        },
      },
      doc,
    );
    return pad;
  }
  if ((step.kind === 'choice' || step.kind === 'multi') && step.inText) {
    const widget = createInlineWordChoice(
      {
        pieces: step.inText,
        choices: choices(step),
        multi: step.kind === 'multi',
        ...(step.kind === 'multi' && step.pick !== undefined ? { need: step.pick } : {}),
        onChoose: (c) => {
          const before = host.currentStep();
          submit(c.id);
          if (host.currentStep() === before) widget.markWrong(c.id);
        },
        onDone: (ids) => {
          const before = host.currentStep();
          submit(ids);
          if (host.currentStep() === before) widget.reset();
        },
      },
      doc,
    );
    return widget;
  }
  if (step.kind === 'choice') {
    const widget = createChoiceButtons(
      choices(step),
      (c) => {
        const before = host.currentStep();
        submit(c.id);
        if (host.currentStep() === before) widget.markWrong(c.id);
      },
      doc,
    );
    return widget;
  }
  if (step.kind === 'verdict') {
    const widget = createVerdictButtons((v) => {
      const before = host.currentStep();
      submit(v);
      if (host.currentStep() === before) widget.markWrong(v);
    }, doc);
    return widget;
  }
  if (step.kind === 'set-clock') {
    const clock = createClockSetter(
      { snapMinutes: step.snapMinutes, onDone: (setting) => submit(setting) },
      doc,
    );
    // Only the full-hours clock stays: its face at the right hour is the answer made visible.
    // A clock with minutes is taken away as before.
    return step.snapMinutes === 60
      ? { ...clock, settle: () => clock.settle(step.h) }
      : { element: clock.element, destroy: clock.destroy };
  }
  if (step.kind === 'order' && step.rows) {
    const build = createBuildSyllableStep(
      { ...step, rows: step.rows },
      (sequence) => {
        const before = host.currentStep();
        submit(sequence);
        if (host.currentStep() === before) build.markWrong();
      },
      doc,
    );
    return build;
  }
  if (step.kind === 'order') {
    const order = createTapOrderStep(
      step.tiles.map((t) => renderPrompt(t)),
      (sequence) => {
        const before = host.currentStep();
        submit(sequence);
        if (host.currentStep() === before) {
          const misplaced = firstMisplacedTile(step, sequence);
          if (misplaced !== null) order.markWrong(misplaced);
        }
      },
      doc,
      step.answer.length,
    );
    return order;
  }
  if (step.kind === 'match') {
    const match = createTapMatchStep(
      step.left.map((t) => renderPrompt(t)),
      step.right.map((o) => renderPrompt(o.label)),
      (pairs) => {
        const before = host.currentStep();
        submit(pairs);
        if (host.currentStep() === before) match.markWrong(wrongPairs(step, pairs));
      },
      doc,
      step.groups ? { groups: true } : undefined,
    );
    return match;
  }
  if (step.kind === 'multi') {
    const multi = createMultiSelectButtons(
      choices(step),
      (ids) => {
        const before = host.currentStep();
        submit(ids);
        if (host.currentStep() === before) multi.reset();
      },
      doc,
    );
    return multi;
  }
  const _exhaustive: never = step;
  throw new Error(`step-card: unknown step kind ${(_exhaustive as { kind: string }).kind}`);
}
