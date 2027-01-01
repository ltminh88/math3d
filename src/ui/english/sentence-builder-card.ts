// Sentence-builder card (LOOK workbook): the picture (or, in the other form, a blank until the
// sentence is built), one slot per card with the full stop after the last, the shuffled word
// cards, and "Kiểm tra". Tap only: a card in the bank goes to the first empty slot, a card in a
// slot goes back. "Kiểm tra" opens once every slot holds a card and the order differs from the
// one last checked, so a double tap or a help move cannot spend a try on its own. A built
// sentence is read aloud. Each hint places one card where it belongs.
import type { SentenceBuilderItem } from '../../english/english-types';
import { cardBank } from '../kit/cards-keep-their-place';
import { createUiButton } from '../kit/ui-button';
import { pictureEl } from './english-picture';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import { helpPlacement, revealPlacement } from './word-tile-placement';
import './sentence-builder-card.css';
import './light-kinds-compact.css';
import './light-kinds-landscape.css';

/** The cards in a random order that is never already the sentence. */
function shuffledCards(cards: readonly string[]): string[] {
  const order = [...cards];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j] as string, order[i] as string];
  }
  if (order.every((card, i) => card === cards[i])) order.push(order.shift() as string);
  return order;
}

export function mountSentenceBuilderCard(
  item: SentenceBuilderItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cueSentenceBuilder'), doc, options);
  root.dataset.doubleTap = 'board';
  const picture = doc.createElement('p');
  picture.className = 'english-prompt english-prompt--picture english-sb-picture';
  picture.appendChild(pictureEl(item.picture, doc));
  picture.hidden = !item.showPicture;
  const slots = doc.createElement('div');
  slots.className = 'english-slots english-sb-slots';
  slots.setAttribute('role', 'group');
  const slotEls = item.cards.map(() => {
    const slot = doc.createElement('div');
    slot.className = 'english-slot';
    slots.appendChild(slot);
    return slot;
  });
  const stop = doc.createElement('span');
  stop.className = 'english-sb-stop';
  stop.textContent = '.';
  slots.appendChild(stop);
  const bank = doc.createElement('div');
  bank.className = 'english-bank';
  bank.setAttribute('role', 'group');
  const kept = cardBank(bank, slots, doc);

  let state: 'open' | 'solved' | 'revealed' = 'open';
  let lastChecked: string | null = null;
  const texts = shuffledCards(item.cards);
  const slotIds = (): (number | null)[] =>
    slotEls.map((slot) => {
      const tile = slot.querySelector<HTMLElement>('.english-tile');
      return tile ? Number(tile.dataset.tileId) : null;
    });
  const placed = (): string[] =>
    slotIds()
      .filter((id): id is number => id !== null)
      .map((id) => texts[id] as string);

  const refresh = () => {
    const full = placed().length === item.cards.length;
    const same = full && placed().join(' ') === lastChecked;
    check.disabled = state !== 'open' || !full || same;
    status.hidden = state !== 'open' || !same;
  };

  const tiles = texts.map((text, id) => {
    const tile = createUiButton(
      { label: text, variant: 'secondary', onClick: () => move(id) },
      doc,
    );
    tile.classList.add('english-choice', 'english-tile');
    tile.dataset.tileId = String(id);
    tile.lang = 'en';
    tile.translate = false;
    bank.appendChild(tile);
    return tile;
  });

  function move(id: number): void {
    if (state !== 'open') return;
    const tile = tiles[id] as HTMLButtonElement;
    for (const t of tiles) t.classList.remove('wrong');
    const empty = slotEls.find((s) => s.childElementCount === 0);
    if (tile.parentElement !== bank) kept.takeBack(tile);
    else if (empty) kept.lend(tile, empty);
    refresh();
  }

  const finish = (next: 'solved' | 'revealed') => {
    state = next;
    kept.closeUp();
    picture.hidden = false;
    for (const tile of tiles) {
      tile.classList.remove('wrong');
      if (tile.parentElement !== bank)
        tile.classList.add(next === 'solved' ? 'correct' : 'revealed');
      tile.disabled = true;
    }
    refresh();
  };

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        if (check.disabled || state !== 'open') return;
        lastChecked = placed().join(' ');
        const verdict = hooks.onAttempt({ kind: 'sentence-builder', cards: placed() });
        if (verdict.correct) {
          finish('solved');
          options.readAloud?.(`${item.cards.join(' ')}.`);
          hooks.onSolved();
        } else if (!verdict.reveal) {
          for (const tile of slots.querySelectorAll('.english-tile')) tile.classList.add('wrong');
          refresh();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-sb-check');
  const status = doc.createElement('p');
  status.className = 'english-sb-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('builderSameOrder');
  body.append(picture, slots, bank, check, status);
  refresh();

  return {
    element: root,
    revealAnswer() {
      for (const tile of tiles) bank.appendChild(tile);
      for (const [slot, id] of revealPlacement(item.cards, texts).entries()) {
        slotEls[slot]?.appendChild(tiles[id] as HTMLButtonElement);
      }
      finish('revealed');
    },
    helpOnce() {
      if (state !== 'open') return false;
      const step = helpPlacement(item.cards, texts, slotIds());
      if (!step) return false;
      const slot = slotEls[step.slot] as HTMLElement;
      const occupant = slot.querySelector<HTMLElement>('.english-tile');
      if (occupant) kept.takeBack(occupant);
      kept.lend(tiles[step.tile] as HTMLButtonElement, slot);
      for (const t of tiles) t.classList.remove('wrong');
      refresh();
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
