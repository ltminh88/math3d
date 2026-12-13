// Case-pair board (LOOK workbook): one big uppercase letter and four small letters. Tap the
// small letter that goes with the big one, then tap "Kiểm tra", which opens only for a pick
// that differs from the one last checked, so a double tap cannot spend two tries. A wrong
// check marks the pick (✗) and shakes it gently until it changes. A hint says the letter's
// key word, then lights the right small letter; a revealed board shows it neutrally, unlike
// a solved one. The locked Check button hides after solve/reveal so the board never scrolls.
import { casePairHint } from '../../english/content/look-wb/look-wb-case-pair';
import type { CasePairItem } from '../../english/english-types';
import { createUiButton } from '../kit/ui-button';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  englishWordEl,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import './case-pair-board.css';
import './case-pair-board-compact.css';
import './case-pair-board-landscape.css';

export function mountCasePairBoard(
  item: CasePairItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueCasePair'), doc, options);
  const prompt = doc.createElement('p');
  prompt.className = 'english-cp-prompt';
  prompt.appendChild(englishWordEl(item.prompt, doc));
  const big = doc.createElement('p');
  big.className = 'english-cp-big';
  big.appendChild(englishWordEl(item.letter.toUpperCase(), doc));
  const scene = doc.createElement('div');
  scene.className = 'english-cp-scene';
  scene.setAttribute('role', 'group');
  scene.setAttribute('aria-label', tei('cueCasePair'));
  body.append(prompt, big, scene);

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

  const buttons = item.choices.map((letter, index) => {
    const button = createUiButton(
      {
        label: letter,
        variant: 'secondary',
        ariaLabel: letter,
        onClick: () => {
          if (state !== 'open') return;
          picked = picked === index ? null : index;
          render();
        },
      },
      doc,
    );
    button.classList.add('english-choice', 'english-cp-option');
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
        const verdict = hooks.onAttempt({ kind: 'case-pair', index: picked });
        if (verdict.correct) {
          state = 'solved';
          wrongPick = null;
          render();
          hooks.onSolved();
        } else if (!verdict.reveal) {
          wrongPick = picked;
          render();
          buttons[picked]?.classList.remove('shake');
          void buttons[picked]?.offsetWidth;
          buttons[picked]?.classList.add('shake');
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-cp-check');
  const status = doc.createElement('p');
  status.className = 'english-cp-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('casePairSameBoard');
  body.append(check, status);

  function render(): void {
    for (const [index, button] of buttons.entries()) {
      button.classList.toggle('selected', picked === index);
      button.classList.toggle('wrong', state === 'open' && wrongPick === index && picked === index);
      button.classList.toggle('correct', state === 'solved' && index === item.answer);
      button.classList.toggle('revealed', state === 'revealed' && index === item.answer);
      button.classList.toggle('hinted', hints >= 2 && index === item.answer);
      button.setAttribute('aria-pressed', String(picked === index));
      // A revealed board picks nothing, so the right letter carries its answer
      // in its name, the way a placed sticker or a painted thing does.
      const revealed = state === 'revealed' && index === item.answer;
      button.setAttribute(
        'aria-label',
        revealed
          ? `${item.choices[index]}, ${tei('casePairCorrectAnswer')}`
          : (item.choices[index] ?? ''),
      );
      button.disabled = state !== 'open';
    }
    const canCheck = picked !== null && picked !== lastChecked;
    check.disabled = state !== 'open' || !canCheck;
    check.hidden = state !== 'open';
    status.hidden = state !== 'open' || canCheck || picked === null;
    check.classList.toggle('english-cp-check--away', !status.hidden);
  }
  render();

  return {
    element: root,
    revealAnswer() {
      state = 'revealed';
      picked = null;
      wrongPick = null;
      render();
      pulse(buttons[item.answer]);
    },
    helpOnce() {
      if (state !== 'open' || hints >= 2) return false;
      hints += 1;
      if (hints === 1) options.speakLine?.(casePairHint(item.letter));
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
