// The guards of the two new ways to answer: a disabled board takes no taps,
// the screen reader hears each sorting, a wrong Xong marks the group name
// too, and chosen words are let go after a wrong try.
import { afterEach, describe, expect, it, vi } from 'vitest';

const heard: string[] = [];
vi.mock('./aria-announcer', () => ({
  announce: (message: string) => heard.push(message),
}));

import { createInlineWordChoice } from './inline-word-choice';
import { openSmallPage, type SmallElement } from './small-dom-for-tests';
import { createTapMatchStep } from './tap-match-step';

afterEach(() => {
  vi.unstubAllGlobals();
  heard.length = 0;
});

const left = ['mèo', 'bàn', 'chó', 'ghế'];
const right = ['con vật', 'đồ vật'];

function mountSort() {
  const page = openSmallPage();
  const done: number[][] = [];
  const widget = createTapMatchStep(
    left,
    right,
    (pairs) => done.push([...pairs]),
    page as unknown as Document,
    { groups: true },
  );
  page.body.append(widget.element as unknown as SmallElement);
  const root = widget.element as unknown as SmallElement;
  const at = (selector: string, value: number) =>
    root
      .querySelectorAll(selector)
      .find((one) => one.getAttribute(selector.slice(1, -1)) === String(value)) as SmallElement;
  return {
    widget,
    root,
    done,
    card: (i: number) => at('[data-left]', i),
    group: (j: number) => at('[data-right]', j),
  };
}

describe('the sorting board guards', () => {
  it('disabled: every card and group name is disabled and taps change nothing', () => {
    const { widget, root, card, group, done } = mountSort();
    card(0).click();
    group(0).click();
    widget.setDisabled(true);
    for (const one of root.querySelectorAll('[data-left], [data-right]'))
      expect(one.disabled).toBe(true);
    card(0).click();
    card(1).click();
    group(1).click();
    root.querySelector('.kit-match__done')?.click();
    expect(card(0).parentElement?.classList.contains('kit-sort__place')).toBe(true);
    expect(card(1).parentElement?.classList.contains('kit-sort__bank')).toBe(true);
    expect(done).toEqual([]);
  });

  it('the screen reader hears sorted, unsorted and a full group', () => {
    const { card, group } = mountSort();
    card(0).click();
    group(0).click();
    expect(heard.at(-1)).toContain('mèo');
    expect(heard.at(-1)).toContain('con vật');
    card(0).click();
    expect(heard.at(-1)).toContain('mèo');
    expect(heard.at(-1)).not.toContain('con vật');
    card(0).click();
    group(0).click();
    card(2).click();
    group(0).click();
    card(1).click();
    group(0).click();
    expect(heard.at(-1)).toContain('con vật');
    expect(card(1).parentElement?.classList.contains('kit-sort__bank')).toBe(true);
  });

  it('a wrong Xong marks the group name wrong too', () => {
    const { widget, card, group } = mountSort();
    card(0).click();
    group(1).click();
    widget.markWrong([{ left: 0, right: 1 }]);
    expect(card(0).classList.contains('wrong')).toBe(true);
    expect(group(1).classList.contains('wrong')).toBe(true);
    expect(group(0).classList.contains('wrong')).toBe(false);
  });

  it('a full group name is dimmed, never selected', () => {
    const { card, group } = mountSort();
    card(0).click();
    group(0).click();
    card(2).click();
    group(0).click();
    card(1).click();
    expect(group(0).classList.contains('kit-sort__name--full')).toBe(true);
    expect(group(0).classList.contains('selected')).toBe(false);
  });
});

function mountWords(multi: boolean) {
  const page = openSmallPage();
  const chosen: string[] = [];
  const sent: string[][] = [];
  const widget = createInlineWordChoice(
    {
      pieces: ['Chú thỏ ', 0, ' và ', 1, ' chạy.'],
      choices: [
        { id: 'nhút nhát', label: 'nhút nhát', correct: true },
        { id: 'nhanh nhẹn', label: 'nhanh nhẹn', correct: true },
      ],
      multi,
      onChoose: (choice) => chosen.push(choice.id),
      onDone: (ids) => sent.push([...ids]),
    },
    page as unknown as Document,
  );
  page.body.append(widget.element as unknown as SmallElement);
  const root = widget.element as unknown as SmallElement;
  return { widget, root, chosen, sent, words: () => root.querySelectorAll('.kit-in-text__word') };
}

describe('the tapped sentence guards', () => {
  it('stands as a board for the double-tap guard', () => {
    expect(mountWords(false).root.getAttribute('data-double-tap')).toBe('board');
    expect(mountWords(true).root.getAttribute('data-double-tap')).toBe('board');
  });

  it('disabled: every word is disabled and taps answer nothing', () => {
    const { widget, words, chosen, sent } = mountWords(true);
    widget.setDisabled(true);
    for (const word of words()) expect(word.disabled).toBe(true);
    for (const word of words()) word.click();
    expect(chosen).toEqual([]);
    expect(sent).toEqual([]);
  });

  it('reset lets the chosen words go, so Xong waits again', () => {
    const { widget, root, words, sent } = mountWords(true);
    words()[0]?.click();
    words()[1]?.click();
    expect(root.querySelector('.kit-multi__done')?.disabled).toBe(false);
    widget.reset();
    for (const word of words()) {
      expect(word.classList.contains('selected')).toBe(false);
      expect(word.getAttribute('aria-pressed')).toBe('false');
    }
    expect(root.querySelector('.kit-multi__done')?.disabled).toBe(true);
    root.querySelector('.kit-multi__done')?.click();
    expect(sent).toEqual([]);
  });
});
