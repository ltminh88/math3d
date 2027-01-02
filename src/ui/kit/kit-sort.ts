// Sorting cards into groups: tap a card in the bank, then the group it belongs
// in, by its name or anywhere in its frame. Every group takes the same number
// of cards and exactly that many places stand ready in it, so the board never
// grows; a card that goes up leaves its room in the bank behind
// (cards-keep-their-place.ts), so the cards still lying there neither slide
// together nor sink under the next tap. A placed card tapped again comes back
// to its room. Its own classes (kit-sort.css): no sheet for an ordinary match
// lays this board out.
import './kit-sort.css';
import { announce } from './aria-announcer';
import { cardBank } from './cards-keep-their-place';
import { tkm } from './step-kit-order-match-strings';
import type { TapMatchStep } from './tap-match-step';
import { createUiButton } from './ui-button';
import { tk } from './ui-kit-strings';

/** 4–6 cards over 2–3 groups, the same number for every group; anything else
 * is a programming error. */
export function createKitSort(
  left: readonly string[],
  right: readonly string[],
  onDone: (pairs: number[]) => void,
  doc: Document = document,
): TapMatchStep {
  if (
    left.length < 4 ||
    left.length > 6 ||
    right.length < 2 ||
    right.length > 3 ||
    left.length % right.length !== 0
  ) {
    throw new RangeError(
      `sorting into groups needs 4-6 cards divided evenly over 2-3 groups, got ${left.length} cards, ${right.length} groups`,
    );
  }
  const each = left.length / right.length;
  let disabled = false;
  /** pairs[i] = the group card i is sorted into, or null while it lies in the bank. */
  const pairs: (number | null)[] = left.map(() => null);
  let inHand: number | null = null;
  const element = doc.createElement('div');
  element.className = 'kit-sort';
  element.dataset.doubleTap = 'board';
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', tkm('groupCue'));
  const groups = doc.createElement('div');
  groups.className = 'kit-sort__groups';
  groups.setAttribute('role', 'group');
  groups.setAttribute('aria-label', tkm('groupNames'));
  const bank = doc.createElement('div');
  bank.className = 'kit-sort__bank';
  bank.setAttribute('role', 'group');
  bank.setAttribute('aria-label', tkm('groupCards'));
  const kept = cardBank(bank, groups, doc);
  const done = createUiButton(
    { label: tk('ok'), onClick: () => onDone(pairs.map((p) => p as number)) },
    doc,
  );
  done.classList.add('kit-match__done');

  const cards: HTMLButtonElement[] = [];
  const names: HTMLButtonElement[] = [];
  const places: HTMLElement[][] = right.map(() => []);
  const full = (j: number): boolean => pairs.filter((p) => p === j).length >= each;

  const refresh = () => {
    done.disabled = disabled || pairs.some((p) => p === null);
    for (const [i, card] of cards.entries()) {
      const placed = pairs[i] !== null;
      card.classList.toggle('paired', placed);
      card.classList.toggle('selected', inHand === i);
      card.setAttribute('aria-pressed', String(placed || inHand === i));
      if (placed) card.dataset.pair = String((pairs[i] as number) + 1);
      else card.removeAttribute('data-pair');
      card.disabled = disabled;
    }
    for (const [j, name] of names.entries()) {
      name.classList.toggle('selected', inHand !== null && !full(j));
      name.classList.toggle('kit-sort__name--full', inHand !== null && full(j));
      name.disabled = disabled;
    }
  };
  const takeBack = (i: number) => {
    pairs[i] = null;
    kept.takeBack(cards[i] as HTMLButtonElement);
    announce(tkm('unsorted', { label: left[i] as string }), doc);
  };

  const tapCard = (i: number) => {
    if (disabled) return;
    // A wrong mark stays on its card until that card itself is tapped.
    cards[i]?.classList.remove('wrong');
    if (pairs[i] !== null) takeBack(i);
    else if (inHand === i) inHand = null;
    else {
      inHand = i;
      announce(tk('selected', { label: left[i] as string }), doc);
    }
    refresh();
  };

  const tapGroup = (j: number) => {
    if (disabled || inHand === null) return;
    if (full(j)) {
      // Nothing moves; a screen reader is told why, and the card stays in hand.
      announce(tkm('groupFull', { group: right[j] as string }), doc);
      return;
    }
    const i = inHand;
    inHand = null;
    pairs[i] = j;
    const empty = (places[j] as HTMLElement[]).find((place) => place.children.length === 0);
    kept.lend(cards[i] as HTMLButtonElement, empty as HTMLElement);
    announce(tkm('sorted', { label: left[i] as string, group: right[j] as string }), doc);
    refresh();
  };

  for (const [j, label] of right.entries()) {
    const box = doc.createElement('div');
    box.className = 'kit-sort__group';
    // The frame takes taps like a button does, so the double-tap guard
    // remembers a tap on an empty place (next-step-rests.ts).
    box.dataset.tapTarget = '';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', label);
    const name = createUiButton({ label, variant: 'secondary', onClick: () => tapGroup(j) }, doc);
    name.classList.add('kit-sort__name');
    name.dataset.right = String(j);
    name.dataset.pair = String(j + 1);
    names.push(name);
    const held = doc.createElement('div');
    held.className = 'kit-sort__places';
    for (let n = 0; n < each; n++) {
      const place = doc.createElement('div');
      place.className = 'kit-sort__place';
      (places[j] as HTMLElement[]).push(place);
      held.appendChild(place);
    }
    box.append(name, held);
    // The whole frame takes the card in hand, except a card already in it,
    // which comes back, and the name, which is a button of its own.
    box.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (target.closest?.('[data-left], [data-right]')) return;
      tapGroup(j);
    });
    groups.appendChild(box);
  }
  for (const [i, label] of left.entries()) {
    const card = createUiButton({ label, variant: 'secondary', onClick: () => tapCard(i) }, doc);
    card.classList.add('kit-sort__card');
    card.dataset.left = String(i);
    cards.push(card);
    bank.appendChild(card);
  }
  element.append(groups, bank, done);
  refresh();

  return {
    element,
    markWrong(wrong) {
      // Only the cards are wrong, never the group names they were sorted
      // into; this Xong's marks replace the last one's.
      for (const card of cards) card.classList.remove('wrong');
      for (const { left: i } of wrong) cards[i]?.classList.add('wrong');
    },
    setDisabled: (value) => {
      disabled = value;
      refresh();
    },
    destroy: () => element.remove(),
  };
}
