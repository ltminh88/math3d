// Word-tile order (Phase 1B): tap tiles into the slots to build the sentence,
// then tap Check. Tap-to-place only — no drag, so touch and keyboard play the
// same way (every tile is a real <button>). A wrong order stays in the slots
// for the child to rearrange. A spelling item (LOOK workbook) shows the word's
// picture and lays letter tiles, maybe with one extra letter that fits no slot.
import type { OrderWordsItem } from '../../english/english-types';
import { cardBank } from '../kit/cards-keep-their-place';
import { createUiButton } from '../kit/ui-button';
import { pictureEl } from './english-picture';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  questionParagraph,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import { helpPlacement, revealPlacement } from './word-tile-placement';
import './light-kinds-compact.css';
import './light-kinds-landscape.css';

function shuffledTiles(item: OrderWordsItem): string[] {
  const order = [...item.words, ...(item.extraTiles ?? [])];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j] as string, order[i] as string];
  }
  const solved = item.words.every((word, i) => order[i] === word);
  if (solved && order.length > 1) order.push(order.shift() as string);
  return order;
}

export function mountWordTileOrder(
  item: OrderWordsItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const spelling = item.picture !== undefined;
  const cue = spelling ? tei('cueSpell') : tei('cueOrder');
  const { root, body, gloss } = widgetRoot(item, cue, doc, options);
  root.dataset.doubleTap = 'board';
  if (spelling) {
    root.classList.add('english-spell');
    const picture = doc.createElement('p');
    picture.className = 'english-prompt english-prompt--picture english-spell__picture';
    picture.appendChild(pictureEl(item.picture as string, doc));
    body.appendChild(picture);
  }
  const question = questionParagraph(item.question, doc);
  if (question) body.appendChild(question);
  const slots = doc.createElement('div');
  slots.className = 'english-slots';
  slots.setAttribute('role', 'group');
  slots.setAttribute('aria-label', cue);
  const bank = doc.createElement('div');
  bank.className = 'english-bank';
  bank.setAttribute('role', 'group');
  const kept = cardBank(bank, slots, doc);

  let done = false;
  const tiles: HTMLButtonElement[] = [];
  const texts: string[] = [];
  const slotEls = (): HTMLElement[] => [...slots.children] as HTMLElement[];
  const slotTileIds = (): (number | null)[] =>
    slotEls().map((slot) => {
      const tile = slot.querySelector<HTMLElement>('.english-tile');
      return tile ? Number(tile.dataset.tileId) : null;
    });
  const slotWords = (): string[] =>
    slotTileIds()
      .filter((id): id is number => id !== null)
      .map((id) => texts[id] as string);

  const refreshCheck = () => {
    check.disabled = done || slotWords().length !== item.words.length;
  };

  /** Places one tile where it belongs; false when every slot is already right. */
  const place = (): boolean => {
    if (done) return false;
    const move = helpPlacement(item.words, texts, slotTileIds());
    if (!move) return false;
    const slot = slotEls()[move.slot] as HTMLElement;
    const occupant = slot.querySelector<HTMLElement>('.english-tile');
    if (occupant) {
      occupant.classList.remove('wrong');
      kept.takeBack(occupant);
    }
    const tile = tiles[move.tile] as HTMLButtonElement;
    tile.classList.remove('wrong');
    kept.lend(tile, slot);
    return true;
  };

  const help = (): boolean => {
    const placed = place();
    refreshCheck();
    return placed;
  };

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        if (done || slotWords().length !== item.words.length) return;
        const verdict = hooks.onAttempt({ kind: 'order-words', words: slotWords() });
        if (verdict.correct) {
          done = true;
          kept.closeUp();
          for (const tile of tiles) {
            if (tile.parentElement !== bank) tile.classList.add('correct');
            tile.disabled = true;
          }
          check.disabled = true;
          hooks.onSolved();
        } else if (!verdict.reveal) {
          for (const tile of slots.querySelectorAll('.english-tile')) {
            tile.classList.add('wrong');
          }
          check.disabled = true;
          if (verdict.help) place();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check');
  check.disabled = true;

  /** One tap moves the tile: bank -> first empty slot, slot -> back to its place in the bank. */
  const toggleTile = (tile: HTMLButtonElement) => {
    if (done) return;
    tile.classList.remove('wrong');
    const inSlot = tile.parentElement?.classList.contains('english-slot') ?? false;
    if (inSlot) {
      kept.takeBack(tile);
    } else {
      const empty = slotEls().find((s) => s.childElementCount === 0);
      if (empty) kept.lend(tile, empty);
    }
    refreshCheck();
  };

  for (const word of shuffledTiles(item)) {
    const tile = createUiButton(
      { label: word, variant: 'secondary', onClick: () => toggleTile(tile) },
      doc,
    );
    tile.classList.add('english-choice', 'english-tile');
    tile.dataset.tileId = String(tiles.length);
    tile.lang = 'en';
    tile.translate = false;
    tiles.push(tile);
    texts.push(word);
    bank.appendChild(tile);
  }
  for (let i = 0; i < item.words.length; i++) {
    const slot = doc.createElement('div');
    slot.className = 'english-slot';
    slots.appendChild(slot);
  }
  body.append(slots, bank, check);

  return {
    element: root,
    revealAnswer() {
      done = true;
      kept.closeUp();
      for (const tile of tiles) bank.appendChild(tile);
      for (const [index, id] of revealPlacement(item.words, texts).entries()) {
        const tile = tiles[id] as HTMLButtonElement;
        (slotEls()[index] as HTMLElement).appendChild(tile);
        tile.classList.add('correct');
      }
      for (const tile of tiles) {
        tile.classList.remove('wrong');
        tile.disabled = true;
      }
      check.disabled = true;
    },
    // R143: each hint places the next word that is not in its own slot yet
    // (rung 1 → the first word, rung 2 → the second). A tile sitting in
    // the wrong slot goes back to the bank first, so the hint never shows
    // a word in the wrong place and never moves a word already right.
    helpOnce: help,
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      root.remove();
    },
  };
}
