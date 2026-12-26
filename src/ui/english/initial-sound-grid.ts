// Initial-sound grid (expansion Phase 3B): 6 pictures, tap every one whose
// word starts with the target sound. Two forms: the letter shows (tier 1)
// or stays hidden and the child only hears it (tier 2–3, `hearOnly`) —
// the run's "🔊 Nghe" button speaks the letter. Taps toggle a local
// selection; the Check button opens after the first pick and submits the
// set as one attempt. A wrong set marks the picked pictures that do not
// belong and stays enabled, so the child can fix it; a right pick keeps the
// look of a chosen picture, or the child would take it back.

import type { SameInitialSoundItem } from '../../english/english-types';
import { createUiButton } from '../kit/ui-button';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  pictureChoiceButton,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import './initial-sound-grid.css';
import './initial-sound-short-frames.css';
import './initial-sound-short-portrait.css';

export function mountInitialSoundGrid(
  item: SameInitialSoundItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueInitialSound'), doc, options);
  if (item.hearOnly !== true) {
    const letter = doc.createElement('p');
    letter.className = 'english-sound-letter';
    letter.lang = 'en';
    letter.textContent = item.sound;
    body.appendChild(letter);
  }
  const grid = doc.createElement('div');
  grid.className = 'english-choice-grid english-initial-sound-grid';
  grid.setAttribute('role', 'group');
  body.appendChild(grid);
  const answerWords = new Set(item.answers);
  const selected = new Set<string>();
  let done = false;
  // After a wrong check the button rests until the picks change, so a double
  // tap on it is one miss and checking the same set again counts for nothing.
  let checkRests = false;
  const buttons = item.choices.map((choice, index) => {
    const button = pictureChoiceButton(
      choice.picture,
      choice.word,
      index,
      () => {
        if (done || button.disabled) return;
        if (selected.has(choice.word)) {
          selected.delete(choice.word);
          button.classList.remove('selected', 'wrong');
        } else {
          selected.add(choice.word);
          button.classList.add('selected');
          button.classList.remove('wrong');
        }
        checkRests = false;
        check.removeAttribute('aria-disabled');
        refreshCheck();
      },
      doc,
    );
    grid.appendChild(button);
    return button;
  });
  const markWrongChoices = () => {
    for (const [index, button] of buttons.entries()) {
      const word = item.choices[index]?.word ?? '';
      if (selected.has(word) && !answerWords.has(word)) button.classList.add('wrong');
    }
  };
  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        if (done || selected.size === 0 || checkRests) return;
        const verdict = hooks.onAttempt({ kind: 'same-initial-sound', words: [...selected] });
        if (verdict.correct) {
          done = true;
          for (const [index, button] of buttons.entries()) {
            button.disabled = true;
            const choice = item.choices[index];
            if (choice && answerWords.has(choice.word)) {
              button.classList.add('correct');
            }
          }
          check.disabled = true;
          hooks.onSolved();
        } else if (!verdict.reveal) {
          checkRests = true;
          check.setAttribute('aria-disabled', 'true');
          markWrongChoices();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check');
  check.disabled = true;
  body.appendChild(check);
  const refreshCheck = () => {
    check.disabled = done || selected.size === 0;
  };
  return {
    element: root,
    revealAnswer() {
      done = true;
      markWrongChoices();
      for (const [index, button] of buttons.entries()) {
        button.disabled = true;
        const choice = item.choices[index];
        if (choice && answerWords.has(choice.word)) {
          button.classList.add('correct');
        }
      }
      check.disabled = true;
    },
    helpOnce() {
      if (done) return false;
      const wrong = buttons.filter((b, i) => {
        const choice = item.choices[i];
        return choice !== undefined && !answerWords.has(choice.word) && !b.disabled;
      });
      if (wrong.length === 0) return false;
      const pick = wrong[Math.floor(Math.random() * wrong.length)] as HTMLButtonElement;
      pick.disabled = true;
      pick.classList.add('eliminated');
      pick.classList.remove('selected');
      const index = buttons.indexOf(pick);
      const choice = item.choices[index];
      if (choice) selected.delete(choice.word);
      checkRests = false;
      check.removeAttribute('aria-disabled');
      refreshCheck();
      return true;
    },
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      root.remove();
    },
  };
}
