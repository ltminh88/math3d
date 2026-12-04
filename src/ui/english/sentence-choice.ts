// Sentence choice (expansion Phase 3B): hear a sentence, tap it among 2–3
// written ones. Same tap flow as the fill choice: wrong taps stay enabled,
// the right tap locks the widget. The run's "🔊 Nghe" button (widgetRoot)
// speaks the sentence; each choice is a full English sentence, stacked in
// one column so it wraps at 360 px.
import { expectedOf } from '../../english/engine/answer-check';
import type { ListenChooseSentenceItem } from '../../english/english-types';
import { tei } from './english-strings';
import {
  choiceButton,
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import './sentence-choice.css';

export function mountSentenceChoice(
  item: ListenChooseSentenceItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueListenSentence'), doc, options);
  const grid = doc.createElement('div');
  grid.className = 'english-choice-grid english-sentence-grid';
  grid.setAttribute('role', 'group');
  body.appendChild(grid);
  const expected = expectedOf(item);
  const answerIndex = expected.kind === 'listen-choose-sentence' ? expected.index : -1;
  let done = false;
  const buttons = item.choices.map((choice, index) => {
    const button = choiceButton(
      choice,
      index,
      () => {
        if (done) return;
        const verdict = hooks.onAttempt({ kind: 'listen-choose-sentence', index });
        if (verdict.correct) {
          done = true;
          button.classList.add('correct');
          for (const b of buttons) b.disabled = true;
          hooks.onSolved();
        } else if (!verdict.reveal) {
          button.classList.add('wrong');
        }
      },
      doc,
      true,
    );
    button.classList.add('english-sentence-choice');
    grid.appendChild(button);
    return button;
  });
  return {
    element: root,
    revealAnswer() {
      done = true;
      for (const [index, button] of buttons.entries()) {
        button.disabled = true;
        if (index === answerIndex) button.classList.add('correct');
      }
    },
    helpOnce() {
      if (done) return false;
      const wrong = buttons.filter((b, i) => i !== answerIndex && !b.disabled);
      if (wrong.length === 0) return false;
      const pick = wrong[Math.floor(Math.random() * wrong.length)] as HTMLButtonElement;
      pick.disabled = true;
      pick.classList.add('eliminated');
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
