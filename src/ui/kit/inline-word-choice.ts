// A word tapped where it stands in its sentence. The sentence is one piece of
// text, joined exactly as its pieces are written; each tappable word is a real
// button in the flow of the line, the same size as the words around it. One
// word answers at once, or several are toggled and sent with "Xong".
import './inline-word-choice.css';
import { toggleSelection } from '../../reasoning/reasoning-step-answers';
import { announce } from './aria-announcer';
import type { Choice } from './choice-buttons';
import { createUiButton } from './ui-button';
import { tk } from './ui-kit-strings';

export interface InlineWordChoiceOptions {
  /** The sentence in pieces: plain text as written, a number for the word at that place in `choices`. */
  pieces: readonly (string | number)[];
  choices: readonly Choice[];
  /** Several words may be chosen, then "Xong"; otherwise one tap answers. */
  multi: boolean;
  /** Exactly this many words must be chosen before "Xong" lights, when the
   * command names a number ("Tìm hai từ …"). */
  need?: number;
  onChoose: (choice: Choice) => void;
  onDone: (selectedIds: string[]) => void;
}

export interface InlineWordChoice {
  element: HTMLElement;
  /** Keeps a wrong word marked while its step goes on; it can still be pressed. */
  markWrong(id: string): void;
  /** Clears the chosen words (after a wrong try). */
  reset(): void;
  setDisabled(disabled: boolean): void;
  destroy(): void;
}

/** Punctuation that belongs to the word before it, never at a line's start. */
const CLOSING = /^[.,;:!?…%°)”’»]+/;
/** Punctuation that belongs to the word after it, never at a line's end. */
const OPENING = /[“‘«(]+$/;

export function createInlineWordChoice(
  options: InlineWordChoiceOptions,
  doc: Document = document,
): InlineWordChoice {
  const { pieces, choices, multi, need } = options;
  const places = pieces.filter((piece): piece is number => typeof piece === 'number');
  const everyWordOnce =
    choices.length >= 2 &&
    choices.length <= 6 &&
    places.length === choices.length &&
    new Set(places).size === places.length &&
    places.every((place) => place >= 0 && place < choices.length);
  if (!everyWordOnce) {
    throw new RangeError(
      `createInlineWordChoice needs 2-6 words, each once in the sentence, got ${choices.length} words at ${places.join(',')}`,
    );
  }
  let selected: string[] = [];
  let disabled = false;
  const element = doc.createElement('div');
  element.className = multi ? 'kit-multi kit-in-text' : 'kit-choices kit-in-text';
  element.dataset.doubleTap = 'board';
  element.setAttribute('role', 'group');
  element.setAttribute(
    'aria-label',
    tk(need === 2 ? 'pickTwoWords' : multi ? 'pickMany' : 'choices'),
  );
  const sentence = doc.createElement('p');
  sentence.className = 'kit-in-text__sentence';
  element.appendChild(sentence);

  const done = multi
    ? createUiButton({ label: tk('ok'), onClick: () => options.onDone([...selected]) }, doc)
    : null;
  done?.classList.add('kit-multi__done');
  if (done) element.appendChild(done);

  const buttons = new Map<string, HTMLButtonElement>();
  const render = () => {
    for (const [id, button] of buttons) {
      button.setAttribute('aria-pressed', String(selected.includes(id)));
      button.disabled = disabled;
    }
    if (done)
      done.disabled =
        disabled || (need === undefined ? selected.length === 0 : selected.length !== need);
  };

  const tap = (choice: Choice) => {
    if (multi) {
      selected = toggleSelection(selected, choice.id);
      announce(
        tk(selected.includes(choice.id) ? 'selected' : 'unselected', { label: choice.label }),
        doc,
      );
    } else {
      selected = [choice.id];
      announce(choice.label, doc);
    }
    render();
    if (!multi) options.onChoose(choice);
  };

  const wordButton = (choice: Choice): HTMLButtonElement => {
    const button = createUiButton(
      { label: choice.label, variant: 'secondary', onClick: () => tap(choice) },
      doc,
    );
    button.classList.add('kit-in-text__word');
    button.dataset.choice = choice.id;
    buttons.set(choice.id, button);
    return button;
  };

  // Walk the pieces, keeping closing punctuation in the word's own unbreakable
  // unit and opening punctuation with the word it opens, so a line never
  // starts with a full stop or ends with an opening quote.
  const mark = (text: string, openingMark = false): HTMLElement => {
    const span = doc.createElement('span');
    span.className = openingMark
      ? 'kit-in-text__mark kit-in-text__mark--opening'
      : 'kit-in-text__mark';
    span.textContent = text;
    return span;
  };
  let unit: HTMLElement | null = null;
  let opening = '';
  for (const [index, piece] of pieces.entries()) {
    if (typeof piece === 'number') {
      unit = doc.createElement('span');
      unit.className = 'kit-in-text__unit';
      if (opening) unit.appendChild(mark(opening, true));
      opening = '';
      unit.appendChild(wordButton(choices[piece] as Choice));
      sentence.appendChild(unit);
      continue;
    }
    let text = piece;
    if (unit) {
      const closing = text.match(CLOSING)?.[0] ?? '';
      if (closing) {
        unit.appendChild(mark(closing));
        text = text.slice(closing.length);
      }
      unit = null;
    }
    if (typeof pieces[index + 1] === 'number') {
      opening = text.match(OPENING)?.[0] ?? '';
      if (opening) text = text.slice(0, -opening.length);
    }
    if (text) sentence.appendChild(doc.createTextNode(text));
  }
  render();

  return {
    element,
    markWrong: (id) => buttons.get(id)?.classList.add('wrong'),
    reset: () => {
      selected = [];
      for (const button of buttons.values()) button.classList.remove('wrong');
      render();
    },
    setDisabled: (value) => {
      disabled = value;
      render();
    },
    destroy: () => element.remove(),
  };
}
