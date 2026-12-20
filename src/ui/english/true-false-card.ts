// True/false card (LOOK workbook): the picture row, the sentence (the run's "🔊 Nghe" button
// reads it) and two big buttons, ✓ Đúng and ✗ Sai, each with icon and text so colour is never
// the only cue. A wrong tap disables that button, so the child taps the other one; the right tap
// locks the card. No help: removing the wrong button would give the answer away.
import type { TrueFalseItem } from '../../english/english-types';
import { createUiButton } from '../kit/ui-button';
import { pictureEl } from './english-picture';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  englishWordEl,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import './true-false-card.css';
import './light-kinds-compact.css';
import './light-kinds-landscape.css';

const CHOICES = [
  { value: true, icon: '✓', label: () => tei('trueLabel') },
  { value: false, icon: '✗', label: () => tei('falseLabel') },
] as const;

export function mountTrueFalseCard(
  item: TrueFalseItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueTrueFalse'), doc, options);
  const pictures = doc.createElement('div');
  pictures.className = 'english-tf-pictures';
  pictures.dataset.count = String(item.pictures.length);
  for (const picture of item.pictures) pictures.appendChild(pictureEl(picture, doc));
  const sentence = doc.createElement('p');
  sentence.className = 'english-tf-sentence';
  sentence.appendChild(englishWordEl(item.sentence, doc));
  const row = doc.createElement('div');
  row.className = 'english-tf-buttons';
  row.setAttribute('role', 'group');
  body.append(pictures, sentence, row);

  let done = false;
  const buttons = CHOICES.map((choice, index) => {
    const label = choice.label();
    const button = createUiButton(
      {
        label,
        variant: 'secondary',
        ariaLabel: label,
        onClick: () => {
          if (done) return;
          const verdict = hooks.onAttempt({ kind: 'true-false', value: choice.value });
          if (verdict.correct) {
            done = true;
            button.classList.add('correct');
            for (const b of buttons) b.disabled = true;
            hooks.onSolved();
          } else {
            button.disabled = true;
            if (!verdict.reveal) button.classList.add('wrong');
          }
        },
      },
      doc,
    );
    button.textContent = '';
    const icon = doc.createElement('span');
    icon.className = 'english-tf-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = choice.icon;
    const text = doc.createElement('span');
    text.textContent = label;
    button.append(icon, text);
    button.classList.add('english-choice', 'english-tf-choice');
    button.dataset.choiceIndex = String(index);
    button.dataset.tf = String(choice.value);
    row.appendChild(button);
    return button;
  });
  const answerButton = buttons[item.answer ? 0 : 1] as HTMLButtonElement;

  return {
    element: root,
    revealAnswer() {
      done = true;
      for (const b of buttons) b.disabled = true;
      answerButton.classList.add('correct');
    },
    helpOnce: () => false,
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      root.remove();
    },
  };
}
