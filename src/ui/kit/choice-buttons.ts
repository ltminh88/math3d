import './answers-fill-the-row.css';
import './low-landscape-panels.css';
import { announce } from './aria-announcer';
import { createUiButton } from './ui-button';
import { tk } from './ui-kit-strings';

export interface Choice {
  id: string;
  label: string;
  /** A drawing the button carries in place of its words; the label still names it. */
  face?: SVGSVGElement;
}

export interface ChoiceButtons {
  element: HTMLElement;
  setDisabled(disabled: boolean): void;
  /** Keeps a wrong pick marked while its step goes on; it can still be pressed. */
  markWrong(id: string): void;
  destroy(): void;
}

/** Letters a label may have and still stand three or four to a row on a phone. */
const SHORT_LABEL = 9;
/** Letters a label may have and still stand two to a row on an upright phone, on two lines. */
const HALF_ROW_LABEL = 17;

/** 2-4 large answer buttons. More or fewer is a programming error, so it throws. */
export function createChoiceButtons(
  choices: readonly Choice[],
  onChoose: (choice: Choice) => void,
  doc: Document = document,
): ChoiceButtons {
  if (choices.length < 2 || choices.length > 4) {
    throw new RangeError(`createChoiceButtons needs 2-4 choices, got ${choices.length}`);
  }
  const element = doc.createElement('div');
  const long = choices.every((choice) => choice.label.length > SHORT_LABEL);
  const drawn = choices.some((choice) => choice.face);
  element.className = drawn
    ? 'kit-choices kit-choices--drawn'
    : long
      ? 'kit-choices kit-choices--long'
      : 'kit-choices';
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', tk('choices'));
  const buttons = choices.map((choice) => {
    const button = createUiButton(
      {
        label: choice.label,
        variant: 'secondary',
        onClick: () => {
          announce(choice.label, doc);
          onChoose(choice);
        },
      },
      doc,
    );
    if (choice.face) {
      button.textContent = '';
      button.setAttribute('aria-label', choice.label);
      button.appendChild(choice.face);
    }
    // A label with a row break in it (pictures standing five to a row) keeps the break
    // wherever the buttons stand: the level and the practice box share the kit rule.
    if (choice.label.includes('\n')) button.classList.add('kit-choice--lines');
    return button;
  });
  if (buttons.length === 4) {
    // Four answers stand four or two to a row, never three and one: a pair keeps together.
    for (const row of [buttons.slice(0, 2), buttons.slice(2)]) {
      const pair = doc.createElement('div');
      pair.className = 'kit-choices__pair';
      pair.append(...row);
      element.appendChild(pair);
    }
    const longest = Math.max(...choices.map((choice) => choice.label.length));
    if (longest > HALF_ROW_LABEL) element.className += ' kit-choices--sentences';
    else if (!long && longest > SHORT_LABEL) element.className += ' kit-choices--some-long';
  } else {
    element.append(...buttons);
  }
  return {
    element,
    setDisabled: (disabled) => {
      for (const button of buttons) button.disabled = disabled;
    },
    markWrong: (id) => {
      choices.forEach((choice, i) => {
        if (choice.id === id) buttons[i]?.classList.add('wrong');
      });
    },
    destroy: () => element.remove(),
  };
}
