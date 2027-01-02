// Sorting cards into groups: tap a card, then its group. Every group takes the
// same number of cards, with exactly that many places standing ready, so the
// board never grows; a placed card tapped again comes back to the bank.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openSmallPage, type SmallElement } from './small-dom-for-tests';
import { createTapMatchStep } from './tap-match-step';

afterEach(() => vi.unstubAllGlobals());

const left = ['mèo', 'bàn', 'chó', 'ghế', 'gà', 'tủ'];
const right = ['con vật', 'đồ vật'];

function mount(cards = left, groups = right) {
  const page = openSmallPage();
  const done: number[][] = [];
  const widget = createTapMatchStep(
    cards,
    groups,
    (pairs) => done.push([...pairs]),
    page as unknown as Document,
    { groups: true },
  );
  page.body.append(widget.element as unknown as SmallElement);
  const root = widget.element as unknown as SmallElement;
  const card = (i: number) => {
    const found = root
      .querySelectorAll('[data-left]')
      .find((b) => b.getAttribute('data-left') === String(i));
    if (!found) throw new Error(`no card ${i}`);
    return found;
  };
  const group = (j: number) => {
    const found = root
      .querySelectorAll('[data-right]')
      .find((b) => b.getAttribute('data-right') === String(j));
    if (!found) throw new Error(`no group ${j}`);
    return found;
  };
  const sort = (i: number, j: number) => {
    card(i).click();
    group(j).click();
  };
  return { page, widget, root, card, group, sort, done };
}

describe('sorting cards into groups', () => {
  it('stands the groups above a bank of cards, with room reserved in each group', () => {
    const { root } = mount();
    expect(root.classList.contains('kit-sort')).toBe(true);
    expect(root.getAttribute('data-double-tap')).toBe('board');
    const groups = root.querySelector('.kit-sort__groups');
    const bank = root.querySelector('.kit-sort__bank');
    expect(groups).not.toBeNull();
    expect(bank?.querySelectorAll('[data-left]')).toHaveLength(6);
    // Six cards over two groups: three places stand ready in each.
    for (const box of groups?.querySelectorAll('.kit-sort__group') ?? [])
      expect(box.querySelectorAll('.kit-sort__place')).toHaveLength(3);
    expect(root.querySelector('.kit-match__done')?.disabled).toBe(true);
  });

  it('a group takes card after card, the earlier ones keeping their places', () => {
    const { card, sort } = mount();
    sort(0, 0);
    const firstSlot = card(0).parentElement;
    sort(2, 0);
    sort(4, 0);
    expect(card(0).parentElement).toBe(firstSlot);
    expect(card(0).getAttribute('aria-pressed')).toBe('true');
    expect(card(0).classList.contains('paired')).toBe(true);
    const slots = [0, 2, 4].map((i) => card(i).parentElement);
    expect(new Set(slots).size).toBe(3);
  });

  it('tapping a placed card takes it back out of its group', () => {
    const { card, sort, root } = mount();
    sort(1, 1);
    card(1).click();
    expect(card(1).parentElement?.classList.contains('kit-sort__bank')).toBe(true);
    expect(card(1).getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector('.kit-match__done')?.disabled).toBe(true);
  });

  it('a group with no card in hand does nothing, and a card tapped twice rests', () => {
    const { card, group } = mount();
    group(0).click();
    expect(card(0).parentElement?.classList.contains('kit-sort__bank')).toBe(true);
    card(0).click();
    expect(card(0).classList.contains('selected')).toBe(true);
    card(0).click();
    expect(card(0).classList.contains('selected')).toBe(false);
    card(0).click();
    card(1).click();
    expect(card(0).classList.contains('selected')).toBe(false);
    expect(card(1).classList.contains('selected')).toBe(true);
  });

  it('Xong waits for every card and submits the group of each, repeats and all', () => {
    const { root, sort, done } = mount();
    for (const [i, j] of [
      [0, 0],
      [1, 1],
      [2, 0],
      [3, 1],
      [4, 0],
    ] as const)
      sort(i, j);
    expect(root.querySelector('.kit-match__done')?.disabled).toBe(true);
    sort(5, 1);
    const doneButton = root.querySelector('.kit-match__done');
    expect(doneButton?.disabled).toBe(false);
    doneButton?.click();
    expect(done).toEqual([[0, 1, 0, 1, 0, 1]]);
  });

  it('marks the wrongly sorted cards after a wrong Xong', () => {
    const { widget, card, sort } = mount();
    sort(0, 1);
    widget.markWrong([{ left: 0, right: 1 }]);
    expect(card(0).classList.contains('wrong')).toBe(true);
    card(0).click();
    expect(card(0).classList.contains('wrong')).toBe(false);
  });

  it('marks only the wrong cards, never their group names, and keeps each mark until that card is tapped', () => {
    const { widget, card, group, sort } = mount();
    sort(0, 1);
    sort(1, 0);
    sort(2, 0);
    widget.markWrong([
      { left: 0, right: 1 },
      { left: 1, right: 0 },
    ]);
    expect(card(0).classList.contains('wrong')).toBe(true);
    expect(card(1).classList.contains('wrong')).toBe(true);
    expect(group(0).classList.contains('wrong')).toBe(false);
    expect(group(1).classList.contains('wrong')).toBe(false);
    // Tapping one wrong card back leaves the other marked; so does sorting
    // another card, and tapping a card still in the bank.
    card(0).click();
    expect(card(1).classList.contains('wrong')).toBe(true);
    card(3).click();
    expect(card(1).classList.contains('wrong')).toBe(true);
    group(1).click();
    expect(card(1).classList.contains('wrong')).toBe(true);
    // The next wrong Xong replaces the marks with its own.
    widget.markWrong([{ left: 3, right: 1 }]);
    expect(card(1).classList.contains('wrong')).toBe(false);
    expect(card(3).classList.contains('wrong')).toBe(true);
  });

  it('names each group frame for a screen reader, so a sorted card is read in its group', () => {
    const { root } = mount();
    const frames = root.querySelectorAll('.kit-sort__group');
    expect(frames.map((one) => one.getAttribute('role'))).toEqual(['group', 'group']);
    expect(frames.map((one) => one.getAttribute('aria-label'))).toEqual(right);
  });

  it('the whole frame of a group takes the card in hand, not only its name', () => {
    const { root, card } = mount();
    card(0).click();
    root.querySelectorAll('.kit-sort__group')[1]?.click();
    expect(card(0).getAttribute('data-pair')).toBe('2');
    // A placed card tapped in its frame comes back; the frame does not put it straight in again.
    card(0).click();
    expect(card(0).parentElement?.classList.contains('kit-sort__bank')).toBe(true);
  });

  it('a full group, while a card is in hand, dims its name and takes nothing', () => {
    const { root, card, group, sort } = mount(left.slice(0, 4), right);
    sort(0, 0);
    sort(2, 0);
    card(1).click();
    expect(group(0).classList.contains('kit-sort__name--full')).toBe(true);
    expect(group(1).classList.contains('kit-sort__name--full')).toBe(false);
    group(0).click();
    // Nothing moved: the card is still in hand, and no third place appeared.
    expect(card(1).classList.contains('selected')).toBe(true);
    expect(card(1).parentElement?.classList.contains('kit-sort__bank')).toBe(true);
    expect(
      root.querySelectorAll('.kit-sort__group')[0]?.querySelectorAll('.kit-sort__place'),
    ).toHaveLength(2);
    group(1).click();
    expect(card(1).getAttribute('data-pair')).toBe('2');
  });

  it('refuses fewer than four cards, more than six, or other than two or three groups', () => {
    const page = openSmallPage();
    const make = (cards: string[], groups: string[]) => () =>
      createTapMatchStep(cards, groups, () => {}, page as unknown as Document, { groups: true });
    expect(make(left.slice(0, 3), right)).toThrow(RangeError);
    expect(make([...left, 'vịt'], right)).toThrow(RangeError);
    expect(make(left, ['một'])).toThrow(RangeError);
    expect(make(left, ['a', 'b', 'c', 'd'])).toThrow(RangeError);
  });

  it('refuses cards that do not divide evenly over the groups', () => {
    const page = openSmallPage();
    const make = (cards: string[], groups: string[]) => () =>
      createTapMatchStep(cards, groups, () => {}, page as unknown as Document, { groups: true });
    expect(make(left.slice(0, 5), right)).toThrow(RangeError);
    expect(make(left.slice(0, 4), ['a', 'b', 'c'])).toThrow(RangeError);
    expect(make(left.slice(0, 5), ['a', 'b', 'c'])).toThrow(RangeError);
    expect(make(left.slice(0, 4), right)).not.toThrow();
    expect(make(left, ['a', 'b', 'c'])).not.toThrow();
  });
});
