// Tapping a word where it stands in its sentence: the sentence stays one piece of
// text, the words are real buttons, and choosing one is told to a screen reader.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInlineWordChoice } from './inline-word-choice';
import { openSmallPage, type SmallElement } from './small-dom-for-tests';

afterEach(() => vi.unstubAllGlobals());

const choices = [
  { id: 'cat', label: 'mèo' },
  { id: 'table', label: 'bàn' },
  { id: 'dog', label: 'chó' },
];
const pieces = ['Con ', 0, ' ngủ, con ', 2, ' chạy qua ', 1, '.'] as const;

function mount(multi = false, need?: number) {
  const page = openSmallPage();
  const chosen: string[] = [];
  const done: string[][] = [];
  const widget = createInlineWordChoice(
    {
      pieces,
      choices,
      multi,
      ...(need === undefined ? {} : { need }),
      onChoose: (choice) => chosen.push(choice.id),
      onDone: (ids) => done.push([...ids]),
    },
    page as unknown as Document,
  );
  page.body.append(widget.element as unknown as SmallElement);
  const root = widget.element as unknown as SmallElement;
  const words = () => root.querySelectorAll('[data-choice]');
  const word = (id: string) => {
    const found = words().find((b) => b.getAttribute('data-choice') === id);
    if (!found) throw new Error(`no word ${id}`);
    return found;
  };
  return { page, widget, root, words, word, chosen, done };
}

describe('a word tapped in its sentence', () => {
  it('keeps the sentence one piece of text, punctuation against its word', () => {
    const { root, words } = mount();
    expect(root.classList.contains('kit-choices')).toBe(true);
    const sentence = root.querySelector('.kit-in-text__sentence');
    expect(sentence?.textContent).toBe('Con mèo ngủ, con chó chạy qua bàn.');
    expect(words().map((b) => b.textContent)).toEqual(['mèo', 'chó', 'bàn']);
    // The full stop rides in the same unbreakable unit as its word, so it can
    // never be left at the start of the next line.
    const unit = words()[2]?.parentElement;
    expect(unit?.classList.contains('kit-in-text__unit')).toBe(true);
    expect(unit?.textContent).toBe('bàn.');
    // The mark stands in a span of its own, so the sheet can pull it against the word's box.
    expect(unit?.querySelector('.kit-in-text__mark')?.textContent).toBe('.');
  });

  it('chooses on one tap and says which word is chosen', () => {
    const { word, chosen, page } = mount();
    expect(word('cat').getAttribute('aria-pressed')).toBe('false');
    word('dog').click();
    expect(chosen).toEqual(['dog']);
    expect(word('dog').getAttribute('aria-pressed')).toBe('true');
    expect(word('cat').getAttribute('aria-pressed')).toBe('false');
    expect(page.body.querySelector('[role="status"]')).not.toBeNull();
  });

  it('keeps a wrong word marked and chosen until another word is tapped', () => {
    const { widget, word } = mount();
    word('table').click();
    widget.markWrong('table');
    expect(word('table').classList.contains('wrong')).toBe(true);
    expect(word('table').getAttribute('aria-pressed')).toBe('true');
    word('cat').click();
    expect(word('table').getAttribute('aria-pressed')).toBe('false');
  });

  it('toggles words and waits for Xong when several may be chosen', () => {
    const { root, word, done, widget } = mount(true);
    expect(root.classList.contains('kit-multi')).toBe(true);
    const doneButton = root.querySelector('.kit-multi__done');
    expect(doneButton?.disabled).toBe(true);
    word('cat').click();
    word('dog').click();
    word('dog').click();
    expect(word('cat').getAttribute('aria-pressed')).toBe('true');
    expect(word('dog').getAttribute('aria-pressed')).toBe('false');
    expect(doneButton?.disabled).toBe(false);
    doneButton?.click();
    expect(done).toEqual([['cat']]);
    widget.reset();
    expect(word('cat').getAttribute('aria-pressed')).toBe('false');
    expect(doneButton?.disabled).toBe(true);
  });

  it('lights Xong only when exactly the words asked for are chosen', () => {
    const { root, word } = mount(true, 2);
    const doneButton = root.querySelector('.kit-multi__done');
    expect(root.getAttribute('aria-label')).toBe('Chọn hai từ');
    expect(doneButton?.disabled).toBe(true);
    word('cat').click();
    expect(doneButton?.disabled).toBe(true);
    word('dog').click();
    expect(doneButton?.disabled).toBe(false);
    word('table').click();
    expect(doneButton?.disabled).toBe(true);
    word('table').click();
    expect(doneButton?.disabled).toBe(false);
  });

  it('refuses a sentence that does not carry every word exactly once', () => {
    const page = openSmallPage();
    const make = (given: readonly (string | number)[]) => () =>
      createInlineWordChoice(
        { pieces: given, choices, multi: false, onChoose: () => {}, onDone: () => {} },
        page as unknown as Document,
      );
    expect(make(['Con ', 0, ' và ', 1, '.'])).toThrow(RangeError);
    expect(make([0, ' ', 0, ' ', 1, ' ', 2])).toThrow(RangeError);
    expect(make([0, ' ', 1, ' ', 3])).toThrow(RangeError);
  });
});
