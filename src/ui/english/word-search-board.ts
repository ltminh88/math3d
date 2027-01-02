// Word-search board (LOOK workbook): the words to find (written, or only pictures), each a button
// that says its word, above a square grid of letter buttons. Tap only: the first tap marks a
// letter, a tap on another letter in the same row or column checks the line between them (in
// either order) when it is 3+ letters long, any other tap starts again from there, and a tap on
// the marked letter lets it go. A found word stays marked in the grid and ticked in the list.
// Hint rung 2 lights up the first letter of a word not found yet.
import { placementCells, wordSearchEnds } from '../../english/engine/word-search-grid';
import type { WordSearchItem } from '../../english/english-types';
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
import './word-search-board.css';
import './word-search-board-compact.css';
import './word-search-held-sideways.css';
import { wordSearchTap } from './word-search-tap';

const WRONG_FLASH_MS = 700;

function wordButton(
  word: WordSearchItem['words'][number],
  showWord: boolean,
  options: EnglishWidgetOptions,
  doc: Document,
): HTMLButtonElement {
  const button = createUiButton(
    { label: '', variant: 'secondary', onClick: () => options.speakLine?.(word.word) },
    doc,
  );
  button.classList.add('english-ws-word');
  button.setAttribute('aria-label', tei('listenWord'));
  button.append(showWord ? englishWordEl(word.word, doc) : pictureEl(word.picture, doc));
  return button;
}

export function mountWordSearchBoard(
  item: WordSearchItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const size = item.rows.length;
  const cue = item.showWords ? tei('cueWordSearch') : tei('cueWordSearchPictures');
  const { root, body, gloss } = widgetRoot(item, cue, doc, options);
  const list = doc.createElement('div');
  list.className = 'english-ws-words';
  const words = item.words.map((w) => wordButton(w, item.showWords, options, doc));
  list.append(...words);
  const frame = doc.createElement('div');
  frame.className = 'english-ws-frame';
  const grid = doc.createElement('div');
  grid.className = 'english-ws-grid';
  grid.style.setProperty('--ws-size', String(size));
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', cue);
  frame.appendChild(grid);
  body.append(list, frame);

  const ends = wordSearchEnds(item);
  const spans = item.words.map((w) => placementCells(w, size));
  const found = new Set<number>();
  let start: number | null = null;
  let done = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const cells = [...item.rows.join('')].map((letter, index) => {
    const cell = doc.createElement('button');
    cell.type = 'button';
    cell.className = 'english-ws-cell';
    cell.textContent = letter;
    cell.lang = 'en';
    cell.translate = false;
    cell.dataset.cell = String(index);
    cell.addEventListener('click', () => tapCell(index));
    grid.appendChild(cell);
    return cell;
  });

  const markWord = (index: number, state: 'found' | 'revealed') => {
    for (const cell of spans[index] ?? []) cells[cell]?.classList.add(state);
    words[index]?.classList.add(state);
  };

  const flashWrong = (from: number, to: number) => {
    const step = Math.floor(from / size) === Math.floor(to / size) ? 1 : size;
    const line: HTMLButtonElement[] = [];
    for (let c = Math.min(from, to); c <= Math.max(from, to); c += step) {
      const cell = cells[c];
      if (cell) line.push(cell);
    }
    for (const cell of line) cell.classList.add('wrong');
    const timer = setTimeout(() => {
      for (const cell of line) cell.classList.remove('wrong');
      timers.delete(timer);
    }, WRONG_FLASH_MS);
    timers.add(timer);
  };

  const select = (cell: number | null) => {
    if (start !== null) cells[start]?.classList.remove('selected');
    start = cell;
    if (cell !== null) cells[cell]?.classList.add('selected');
  };

  function tapCell(cell: number): void {
    if (done) return;
    const tap = wordSearchTap(start, cell, size);
    if (tap !== 'check' || start === null) {
      select(tap === 'unmark' ? null : cell);
      return;
    }
    const [from, to] = [start, cell];
    select(null);
    const index = ends.findIndex(
      (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from),
    );
    if (found.has(index)) return;
    const verdict = hooks.onAttempt({ kind: 'word-search', from, to });
    if (verdict.correct) {
      found.add(index);
      markWord(index, 'found');
      if (found.size === item.words.length) {
        done = true;
        hooks.onSolved();
      }
    } else if (!verdict.reveal) {
      flashWrong(from, to);
    }
  }

  return {
    element: root,
    revealAnswer() {
      done = true;
      select(null);
      for (const index of item.words.keys()) if (!found.has(index)) markWord(index, 'revealed');
      for (const cell of cells) cell.disabled = true;
    },
    helpOnce() {
      const index = item.words.findIndex(
        (_, i) => !found.has(i) && !cells[ends[i]?.from ?? -1]?.classList.contains('lit'),
      );
      if (done || index < 0) return false;
      cells[ends[index]?.from ?? -1]?.classList.add('lit');
      return true;
    },
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      for (const timer of timers) clearTimeout(timer);
      root.remove();
    },
  };
}
