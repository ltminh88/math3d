// Value-check board (LOOK workbook): the value prompt and three drawn scenes. Tap a scene,
// then tap "Kiểm tra", which opens only for a pick that differs from the one last checked, so a
// double tap cannot spend two tries; a short line says why while it still matches. A wrong
// check marks the pick (✗) until it changes. A hint says and shows what to look for, then
// lights the right scene; a revealed board shows it neutrally, unlike a solved one.
import type { ValueCheckItem } from '../../english/english-types';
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
import './value-check-board.css';
import './value-check-board-compact.css';

export function mountValueCheckBoard(
  item: ValueCheckItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueValueCheck'), doc, options);
  const prompt = doc.createElement('p');
  prompt.className = 'english-vc-prompt';
  prompt.appendChild(englishWordEl(item.prompt, doc));
  const scene = doc.createElement('div');
  scene.className = 'english-vc-scene';
  scene.setAttribute('role', 'group');
  scene.setAttribute('aria-label', tei('cueValueCheck'));
  const hintLine = doc.createElement('p');
  hintLine.className = 'english-vc-hint';
  hintLine.hidden = true;
  hintLine.appendChild(englishWordEl(item.hint, doc));
  body.append(prompt, scene, hintLine);

  let picked: number | null = null;
  let lastChecked: number | null = null;
  let wrongPick: number | null = null;
  let hints = 0;
  let state: 'open' | 'solved' | 'revealed' = 'open';
  const pulse = (el: HTMLElement | undefined): void => {
    if (!el) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  };

  const buttons = item.options.map((choice, index) => {
    const button = createUiButton(
      {
        label: choice.word,
        variant: 'secondary',
        ariaLabel: tei('pictureN', { n: index + 1 }),
        onClick: () => {
          if (state !== 'open') return;
          picked = picked === index ? null : index;
          render();
        },
      },
      doc,
    );
    button.textContent = '';
    button.appendChild(pictureEl(choice.picture, doc));
    button.classList.add('english-choice', 'english-vc-option');
    button.dataset.optionIndex = String(index);
    scene.appendChild(button);
    return button;
  });

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        if (state !== 'open' || picked === null || picked === lastChecked) return;
        lastChecked = picked;
        const verdict = hooks.onAttempt({ kind: 'value-check', index: picked });
        if (verdict.correct) {
          state = 'solved';
          wrongPick = null;
          render();
          hooks.onSolved();
        } else if (!verdict.reveal) {
          wrongPick = picked;
          render();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-vc-check');
  const status = doc.createElement('p');
  status.className = 'english-vc-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('valueCheckSameBoard');
  body.append(check, status);

  function render(): void {
    for (const [index, button] of buttons.entries()) {
      button.classList.toggle('selected', picked === index);
      button.classList.toggle('wrong', state === 'open' && wrongPick === index && picked === index);
      button.classList.toggle('correct', state === 'solved' && index === item.answer);
      button.classList.toggle('revealed', state === 'revealed' && index === item.answer);
      button.classList.toggle('hinted', hints >= 2 && index === item.answer);
      button.setAttribute('aria-pressed', String(picked === index));
      button.disabled = state !== 'open';
    }
    hintLine.hidden = hints < 1;
    const canCheck = picked !== null && picked !== lastChecked;
    check.disabled = state !== 'open' || !canCheck;
    status.hidden = state !== 'open' || canCheck || picked === null;
    check.classList.toggle('english-vc-check--away', state !== 'open' || !status.hidden);
  }
  render();

  return {
    element: root,
    revealAnswer() {
      state = 'revealed';
      picked = item.answer;
      wrongPick = null;
      render();
      pulse(buttons[item.answer]);
    },
    helpOnce() {
      if (state !== 'open' || hints >= 2) return false;
      hints += 1;
      if (hints === 1) options.speakLine?.(item.hint);
      else options.speak?.onSpeak();
      render();
      if (hints >= 2) pulse(buttons[item.answer]);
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
