// Sorting cards into groups: tap a card in the bank, then the group it belongs
// in. The groups stand above the bank with places ready in each, as the slots
// of an ordering board do, and a card that goes up leaves its room in the bank
// behind (cards-keep-their-place.ts), so the cards still lying there neither
// slide together nor sink under the next tap. A group takes every card sorted
// into it, one place after another, without pushing the earlier ones out; a
// placed card tapped again comes back to its room.
import './tap-match-groups.css';
import { announce } from './aria-announcer';
import { cardBank } from './cards-keep-their-place';
import { tkm } from './step-kit-order-match-strings';
import type { TapMatchStep } from './tap-match-step';
import { createUiButton } from './ui-button';
import { tk } from './ui-kit-strings';

/** 4–6 cards over 2–3 groups; anything else is a programming error. */
export function createTapMatchGroups(
  left: readonly string[],
  right: readonly string[],
  onDone: (pairs: number[]) => void,
  doc: Document = document,
): TapMatchStep {
  if (left.length < 4 || left.length > 6 || right.length < 2 || right.length > 3) {
    throw new RangeError(
      `sorting into groups needs 4-6 cards and 2-3 groups, got ${left.length} cards, ${right.length} groups`,
    );
  }
  let disabled = false;
  /** pairs[i] = the group card i is sorted into, or null while it lies in the bank. */
  const pairs: (number | null)[] = left.map(() => null);
  let inHand: number | null = null;
  const element = doc.createElement('div');
  element.className = 'kit-match kit-match--groups';
  element.dataset.doubleTap = 'board';
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', tkm('groupCue'));
  const groups = doc.createElement('div');
  groups.className = 'kit-match__groups';
  groups.setAttribute('role', 'group');
  groups.setAttribute('aria-label', tkm('groupNames'));
  const bank = doc.createElement('div');
  bank.className = 'kit-match__bank';
  bank.setAttribute('role', 'group');
  bank.setAttribute('aria-label', tkm('groupCards'));
  const kept = cardBank(bank, groups, doc);
  const done = createUiButton(
    { label: tk('ok'), onClick: () => onDone(pairs.map((p) => p as number)) },
    doc,
  );
  done.classList.add('kit-match__done');

  const cards: HTMLButtonElement[] = [];
  const headers: HTMLButtonElement[] = [];
  const places: HTMLElement[][] = right.map(() => []);
  /** Places standing ready in each group: the share a fair sorting would give it. */
  const ready = Math.ceil(left.length / right.length);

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
    for (const header of headers) {
      header.classList.toggle('selected', inHand !== null);
      header.disabled = disabled;
    }
  };
  const clearWrong = () => {
    for (const button of [...cards, ...headers]) button.classList.remove('wrong');
  };

  const takeBack = (i: number) => {
    pairs[i] = null;
    kept.takeBack(cards[i] as HTMLButtonElement);
    announce(tkm('unsorted', { label: left[i] as string }), doc);
  };

  const tapCard = (i: number) => {
    if (disabled) return;
    clearWrong();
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
    clearWrong();
    const i = inHand;
    inHand = null;
    pairs[i] = j;
    const empty = (places[j] as HTMLElement[]).find((place) => place.childElementCount === 0);
    kept.lend(cards[i] as HTMLButtonElement, empty ?? addPlace(j));
    announce(tkm('sorted', { label: left[i] as string, group: right[j] as string }), doc);
    refresh();
  };

  const addPlace = (j: number): HTMLElement => {
    const place = doc.createElement('div');
    place.className = 'kit-match__slot';
    (places[j] as HTMLElement[]).push(place);
    groupCards[j]?.appendChild(place);
    return place;
  };

  const groupCards: HTMLElement[] = [];
  for (const [j, label] of right.entries()) {
    const box = doc.createElement('div');
    box.className = 'kit-match__group';
    const header = createUiButton({ label, variant: 'secondary', onClick: () => tapGroup(j) }, doc);
    header.classList.add('kit-match__right');
    header.dataset.right = String(j);
    header.dataset.pair = String(j + 1);
    headers.push(header);
    const held = doc.createElement('div');
    held.className = 'kit-match__group-cards';
    groupCards.push(held);
    box.append(header, held);
    groups.appendChild(box);
    for (let n = 0; n < ready; n++) addPlace(j);
  }
  for (const [i, label] of left.entries()) {
    const card = createUiButton({ label, variant: 'secondary', onClick: () => tapCard(i) }, doc);
    card.classList.add('kit-match__left');
    card.dataset.left = String(i);
    cards.push(card);
    bank.appendChild(card);
  }
  element.append(groups, bank, done);
  refresh();

  return {
    element,
    markWrong(wrong) {
      for (const { left: i, right: j } of wrong) {
        cards[i]?.classList.add('wrong');
        headers[j]?.classList.add('wrong');
      }
    },
    setDisabled: (value) => {
      disabled = value;
      refresh();
    },
    destroy: () => element.remove(),
  };
}
