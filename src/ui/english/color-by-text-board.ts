// Color-by-text board (LOOK workbook): tap a swatch (it says its color), tap a thing — it
// shows the chosen color — then tap "Kiểm tra", which opens only for a new coloring. A wrong
// check marks both taps (✗); hints light the right thing, then the right color.
import type { ColorByTextItem } from '../../english/english-types';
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
import './color-by-text-board.css';
import './color-by-text-board-compact.css';
import { COLOR_HEX, paintEl } from './color-by-text-paint';
export function mountColorByTextBoard(
  item: ColorByTextItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueColorByText'), doc, options);
  const sentence = doc.createElement('p');
  sentence.className = 'english-cbt-sentence';
  sentence.appendChild(englishWordEl(item.sentence, doc));
  const palette = doc.createElement('div');
  palette.className = 'english-cbt-palette';
  palette.setAttribute('role', 'group');
  palette.setAttribute('aria-label', tei('colorByTextPalette'));
  const scene = doc.createElement('div');
  scene.className = 'english-cbt-scene';
  scene.setAttribute('role', 'group');
  scene.setAttribute('aria-label', tei('colorByTextScene'));
  body.append(sentence, palette, scene);
  let color: number | null = null;
  let object: number | null = null;
  let lastChecked: string | null = null;
  let wrongKey: string | null = null;
  let hints = 0;
  let state: 'open' | 'solved' | 'revealed' = 'open';
  const key = (): string | null =>
    color === null || object === null ? null : `${color}:${object}`;
  const pulse = (el: HTMLElement | undefined): void => {
    if (!el) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  };

  const swatches = item.colors.map((choice, index) => {
    const button = createUiButton(
      {
        label: choice.word,
        variant: 'secondary',
        ariaLabel: choice.word,
        onClick: () => {
          if (state !== 'open') return;
          color = color === index ? null : index;
          if (color !== null) options.speakLine?.(choice.word);
          render();
        },
      },
      doc,
    );
    button.textContent = '';
    button.append(paintEl(choice.word, choice.picture, doc), englishWordEl(choice.word, doc));
    button.classList.add('english-choice', 'english-cbt-swatch');
    button.dataset.colorIndex = String(index);
    palette.appendChild(button);
    return button;
  });

  const objects = item.objects.map((choice, index) => {
    const button = createUiButton(
      {
        label: choice.word,
        variant: 'secondary',
        ariaLabel: choice.word,
        onClick: () => {
          if (state !== 'open') return;
          object = object === index ? null : index;
          render();
        },
      },
      doc,
    );
    button.textContent = '';
    const painted = doc.createElement('span');
    painted.className = 'english-cbt-painted';
    painted.setAttribute('aria-hidden', 'true');
    button.append(pictureEl(choice.picture, doc), englishWordEl(choice.word, doc), painted);
    button.classList.add('english-choice', 'english-cbt-object');
    button.dataset.objectIndex = String(index);
    scene.appendChild(button);
    return { button, painted };
  });

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        const coloring = key();
        if (state !== 'open' || coloring === null || coloring === lastChecked) return;
        lastChecked = coloring;
        const verdict = hooks.onAttempt({
          kind: 'color-by-text',
          color: color as number,
          object: object as number,
        });
        if (verdict.correct) {
          state = 'solved';
          wrongKey = null;
          render();
          hooks.onSolved();
        } else if (!verdict.reveal) {
          wrongKey = coloring;
          render();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-cbt-check');
  const status = doc.createElement('p');
  status.className = 'english-cbt-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('colorByTextSameBoard');
  body.append(check, status);

  function render(): void {
    const coloring = key();
    const wrong = state === 'open' && coloring !== null && coloring === wrongKey;
    for (const [index, button] of swatches.entries()) {
      button.classList.toggle('selected', color === index);
      button.classList.toggle('wrong', wrong && color === index);
      button.classList.toggle('correct', state === 'solved' && index === item.answerColor);
      button.classList.toggle('revealed', state === 'revealed' && index === item.answerColor);
      button.classList.toggle('hinted', hints >= 2 && index === item.answerColor);
      button.setAttribute('aria-pressed', String(color === index));
      button.disabled = state !== 'open';
    }
    for (const [index, { button, painted }] of objects.entries()) {
      button.classList.toggle('selected', object === index);
      button.classList.toggle('wrong', wrong && object === index);
      button.classList.toggle('correct', state === 'solved' && index === item.answerObject);
      button.classList.toggle('revealed', state === 'revealed' && index === item.answerObject);
      button.classList.toggle('hinted', hints >= 1 && index === item.answerObject);
      button.setAttribute('aria-pressed', String(object === index));
      button.disabled = state !== 'open';
      const shown =
        state === 'open'
          ? object === index && color !== null
            ? item.colors[color]
            : undefined
          : index === item.answerObject
            ? item.colors[item.answerColor]
            : undefined;
      // The painted color is part of the thing's name, so it is read out, not hidden.
      const paintedName = shown ? `, ${tei('colorByTextPainted', { word: shown.word })}` : '';
      button.setAttribute('aria-label', `${item.objects[index]?.word ?? ''}${paintedName}`);
      painted.textContent = '';
      painted.style.background = shown ? (COLOR_HEX[shown.word] ?? '') : '';
      if (shown && !COLOR_HEX[shown.word]) painted.appendChild(pictureEl(shown.picture, doc));
    }
    const canCheck = coloring !== null && coloring !== lastChecked;
    check.disabled = state !== 'open' || !canCheck;
    status.hidden = state !== 'open' || canCheck || coloring === null;
    check.classList.toggle('english-cbt-check--away', state !== 'open' || !status.hidden);
  }
  render();
  return {
    element: root,
    revealAnswer() {
      state = 'revealed';
      color = item.answerColor;
      object = item.answerObject;
      wrongKey = null;
      render();
      pulse(objects[item.answerObject]?.button);
    },
    helpOnce() {
      if (state !== 'open' || hints >= 2) return false;
      hints += 1;
      if (hints === 1) options.speak?.onSpeak();
      else options.speakLine?.(item.colors[item.answerColor]?.word ?? '');
      render();
      pulse(hints === 1 ? objects[item.answerObject]?.button : swatches[item.answerColor]);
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
