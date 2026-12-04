// Number-pictures board (LOOK workbook): the story lines, each with its own speaker, then the
// shuffled pictures. Tapping a picture gives it the next number; tapping a numbered picture takes
// its number off and the higher numbers move down. "Kiểm tra" opens once every picture has a
// number and the board differs from the one last checked, so a double tap cannot spend two
// tries. A wrong check marks the pictures whose number is wrong (✗) until their number changes.
// No help: the run hides the hint for this kind.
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
  const { root, body, gloss } = widgetRoot(item, tei('cueNumberPictures'), doc, options);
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
  let done = false;

  const pictures = item.pictures.map((picture, index) => {
    const button = createUiButton(
      {
        label: '',
        variant: 'secondary',
        ariaLabel: tei('pictureN', { n: index + 1 }),
        onClick: () => {
          if (done) return;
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
        if (done || !canCheckBoard(board, item.pictures.length, lastChecked)) return;
        lastChecked = [...board];
        const verdict = hooks.onAttempt({ kind: 'number-pictures', order: [...board] });
        if (verdict.correct) {
          done = true;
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
  body.appendChild(check);

  function render(): void {
    for (const [index, { button, badge }] of pictures.entries()) {
      const number = numberOfPicture(board, index);
      badge.textContent = number === null ? '' : String(number);
      badge.hidden = number === null;
      button.dataset.number = number === null ? '' : String(number);
      button.classList.toggle('numbered', number !== null);
      if (wrongAt.has(index) && wrongAt.get(index) !== number) wrongAt.delete(index);
      button.classList.toggle('wrong', wrongAt.has(index));
      button.classList.toggle('correct', done);
      button.disabled = done;
    }
    check.disabled = done || !canCheckBoard(board, item.pictures.length, lastChecked);
  }
  render();

  return {
    element: root,
    revealAnswer() {
      done = true;
      board = [...item.order];
      wrongAt.clear();
      render();
    },
    helpOnce() {},
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      root.remove();
    },
  };
}
