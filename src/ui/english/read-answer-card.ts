// Read-and-answer card (expansion Phase 3B): the unit's short text, one
// line per row, each with its own speaker button (the run's "🔊 Nghe" button
// stays off for this kind — kindTraits speakPrompt false); then the
// question and its 2–3 choice buttons. Same tap flow as the fill choice:
// wrong taps stay enabled, the right tap locks the widget.
import { expectedOf } from '../../english/engine/answer-check';
import type { ReadAndAnswerItem } from '../../english/english-types';
import { tei } from './english-strings';
import {
  choiceButton,
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  englishWordEl,
  questionParagraph,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import './read-answer-card.css';

export function mountReadAnswerCard(
  item: ReadAndAnswerItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueReadAnswer'), doc, options);
  for (const line of item.text) {
    const row = doc.createElement('p');
    row.className = 'english-read-line';
    for (const [index, word] of line.split(' ').entries()) {
      if (index > 0) row.append(doc.createTextNode(' '));
      row.appendChild(englishWordEl(word, doc));
    }
    const speaker = doc.createElement('button');
    speaker.type = 'button';
    speaker.className = 'english-line-speaker';
    speaker.textContent = '🔊';
    speaker.setAttribute('aria-label', tei('listenLine'));
    speaker.addEventListener('click', () => options.speakLine?.(line));
    row.appendChild(speaker);
    body.appendChild(row);
  }
  const question = questionParagraph(item.question, doc);
  if (question) body.appendChild(question);
  const grid = doc.createElement('div');
  grid.className = 'english-choice-grid';
  grid.setAttribute('role', 'group');
  body.appendChild(grid);
  const expected = expectedOf(item);
  const answerIndex = expected.kind === 'read-and-answer' ? expected.index : -1;
  let done = false;
  const buttons = item.choices.map((choice, index) => {
    const button = choiceButton(
      choice,
      index,
      () => {
        if (done) return;
        const verdict = hooks.onAttempt({ kind: 'read-and-answer', index });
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
