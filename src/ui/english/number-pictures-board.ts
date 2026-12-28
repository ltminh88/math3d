// Number-pictures board (LOOK workbook): the story lines, each with its own speaker, then the
// shuffled pictures. Tapping a picture gives it the next number; tapping a numbered picture takes
// its number off and the higher numbers move down. "Kiểm tra" opens once every picture has a
// number and the board differs from the one last checked, so a double tap cannot spend two
// tries; a short line says why while the board still matches the last check. A wrong check
// marks the pictures whose number is wrong (✗) until their number changes. A revealed board shows
// the right numbers in a neutral style, unlike a solved one. No help: the run hides the hint.
import {
  canCheckBoard,
  misplacedPictures,
  numberOfPicture,
  tapPicture,
} from '../../english/engine/number-pictures-numbering';
import type { NumberPicturesItem } from '../../english/english-types';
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
import './number-pictures-board.css';
import './number-pictures-board-compact.css';
import './number-pictures-board-foldable.css';

/** The cue names every number the board uses: "1, 2, 3" or "1, 2, 3, 4". */
export function numberPicturesCue(count: number): string {
  const numbers = Array.from({ length: count }, (_, i) => i + 1).join(', ');
  return tei('cueNumberPictures', { numbers });
}

function storyLine(line: string, options: EnglishWidgetOptions, doc: Document): HTMLElement {
  const row = doc.createElement('p');
  row.className = 'english-np-line';
  const speaker = createUiButton(
    { label: '🔊', variant: 'secondary', onClick: () => options.speakLine?.(line) },
    doc,
  );
  speaker.classList.add('english-np-line-speaker');
  speaker.setAttribute('aria-label', tei('listenLine'));
  row.append(speaker, englishWordEl(line, doc));
  return row;
}

export function mountNumberPicturesBoard(
  item: NumberPicturesItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(
    item,
    numberPicturesCue(item.pictures.length),
    doc,
    options,
  );
  const lines = doc.createElement('div');
  lines.className = 'english-np-lines';
  for (const line of item.lines) lines.appendChild(storyLine(line, options, doc));
  const grid = doc.createElement('div');
  grid.className = 'english-np-pictures';
  grid.dataset.count = String(item.pictures.length);
  grid.setAttribute('role', 'group');
  body.append(lines, grid);

  let board: number[] = [];
  let lastChecked: number[] | null = null;
  const wrongAt = new Map<number, number>();
  let state: 'open' | 'solved' | 'revealed' = 'open';

  const pictures = item.pictures.map((picture, index) => {
    const button = createUiButton(
      {
        label: '',
        variant: 'secondary',
        ariaLabel: tei('pictureN', { n: index + 1 }),
        onClick: () => {
          if (state !== 'open') return;
          board = tapPicture(board, index);
          render();
        },
      },
      doc,
    );
    const badge = doc.createElement('span');
    badge.className = 'english-np-badge';
    badge.setAttribute('aria-hidden', 'true');
    button.append(pictureEl(picture, doc), badge);
    button.classList.add('english-np-picture');
    button.dataset.pictureIndex = String(index);
    grid.appendChild(button);
    return { button, badge };
  });

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        if (state !== 'open' || !canCheckBoard(board, item.pictures.length, lastChecked)) return;
        lastChecked = [...board];
        const verdict = hooks.onAttempt({ kind: 'number-pictures', order: [...board] });
        if (verdict.correct) {
          state = 'solved';
          render();
          hooks.onSolved();
        } else if (!verdict.reveal) {
          wrongAt.clear();
          for (const picture of misplacedPictures(item.order, board)) {
            wrongAt.set(picture, numberOfPicture(board, picture) ?? 0);
          }
          render();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-np-check');
  const status = doc.createElement('p');
  status.className = 'english-np-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('numberPicturesSameBoard');
  body.append(check, status);

  function render(): void {
    for (const [index, { button, badge }] of pictures.entries()) {
      const number = numberOfPicture(board, index);
      badge.textContent = number === null ? '' : String(number);
      button.dataset.number = number === null ? '' : String(number);
      button.classList.toggle('numbered', number !== null);
      if (wrongAt.has(index) && wrongAt.get(index) !== number) wrongAt.delete(index);
      button.classList.toggle('wrong', wrongAt.has(index));
      button.classList.toggle('correct', state === 'solved');
      button.classList.toggle('revealed', state === 'revealed');
      button.disabled = state !== 'open';
    }
    const canCheck = canCheckBoard(board, item.pictures.length, lastChecked);
    check.disabled = state !== 'open' || !canCheck;
    status.hidden = state !== 'open' || canCheck || board.length !== item.pictures.length;
  }
  render();

  return {
    element: root,
    revealAnswer() {
      state = 'revealed';
      board = [...item.order];
      wrongAt.clear();
      render();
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
