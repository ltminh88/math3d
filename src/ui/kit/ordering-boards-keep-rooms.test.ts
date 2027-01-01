// The three boards on which a child puts cards in order, in maths and Vietnamese, with English words
// and with the cards of a sentence: in each of them a card that goes up leaves its room behind and
// comes back into it, whether a tap moves it or a hint.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrderWordsItem, SentenceBuilderItem } from '../../english/english-types';
import type { EnglishWidgetHooks } from '../english/english-widget-layout';
import { mountSentenceBuilderCard } from '../english/sentence-builder-card';
import { mountWordTileOrder } from '../english/word-tile-order';
import { BoardElement, lyingIn } from './board-dom-for-tests';
import type { SmallElement } from './small-dom-for-tests';
import { createTapOrderStep } from './tap-order-step';

const SENTENCE = ['I', 'like', 'red', 'apples'];
const hooks: EnglishWidgetHooks = {
  onAttempt: (attempt) => {
    const said =
      attempt.kind === 'order-words'
        ? attempt.words
        : attempt.kind === 'sentence-builder'
          ? attempt.cards
          : [];
    return { correct: said.join(' ') === SENTENCE.join(' '), reveal: false };
  },
  onSolved: () => {},
};

interface Board {
  readonly element: HTMLElement;
  helpOnce?(): boolean;
  revealAnswer?(): void;
}
const maths = (doc: Document): Board => createTapOrderStep(SENTENCE, () => {}, doc);
const words = (doc: Document): Board => {
  const item = { kind: 'order-words', words: SENTENCE } as unknown as OrderWordsItem;
  return mountWordTileOrder(item, hooks, { glosses: [], doc });
};
const cards = (doc: Document): Board => {
  const item = { kind: 'sentence-builder', cards: SENTENCE, picture: '🍎' };
  return mountSentenceBuilderCard(item as unknown as SentenceBuilderItem, hooks, {
    glosses: [],
    doc,
  });
};

/** A board on a page that never scrolls, its cards lying as "like red apples I". */
function onThePage(mount: (doc: Document) => Board) {
  const body = new BoardElement('body');
  const doc = {
    body,
    createElement: (tag: string) => new BoardElement(tag),
    defaultView: {
      getComputedStyle: () => ({ overflowY: 'visible', width: '90px', height: '56px' }),
      requestAnimationFrame: () => 0,
      addEventListener: () => {},
    },
  } as unknown as Document;
  const board = mount(doc);
  body.append(board.element as unknown as SmallElement);
  const part = (name: string) => body.querySelector(name) as SmallElement;
  const bank = body.querySelector('.kit-order__bank') ?? part('.english-bank');
  const slots = body.querySelector('.kit-order__slots') ?? part('.english-slots');
  return {
    /** Taps a card, wherever it lies. */
    tap: (name: string) =>
      body
        .querySelectorAll('button')
        .find((button) => button.textContent === name)
        ?.click(),
    hint: () => board.helpOnce?.(),
    show: () => board.revealAnswer?.(),
    check: () => part('.english-check').click(),
    lying: () => lyingIn(bank),
    /** What the buttons are called that lie on no board, for whoever asks the page. */
    beside: () =>
      body
        .querySelectorAll('button')
        .filter((button) => {
          let around: SmallElement | null = button;
          while (around && around.dataset.doubleTap !== 'board') around = around.parentElement;
          return !around;
        })
        .map((button) => button.textContent),
    up: () => slots.children.map((slot) => slot.textContent || '_').join(' '),
  };
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 0);
  // The shuffle takes the first card to the end, again and again.
  vi.spyOn(Math, 'random').mockReturnValue(0);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe.each([
  ['maths and Vietnamese', maths],
  ['English words', words],
  ['the cards of an English sentence', cards],
])('%s', (_, mount) => {
  it('a card that goes up by a tap leaves its room, and comes back into it', () => {
    const board = onThePage(mount);
    const [one = '', two = '', three = '', four = ''] = board.lying().split(' ');
    board.tap(two);
    board.tap(one);
    expect(board.lying()).toBe(`· · ${three} ${four}`);
    board.tap(two);
    expect(board.lying()).toBe(`· ${two} ${three} ${four}`);
  });

  it('says that it is a board, its cards and its button: a second tap rests longer there', () => {
    expect(onThePage(mount).beside()).toEqual([]);
  });
});

describe.each([
  ['English words', words],
  ['the cards of an English sentence', cards],
])('%s', (_, mount) => {
  it('a hint leaves the room of the card it places', () => {
    const board = onThePage(mount);
    const before = board.lying();
    board.hint();
    expect(board.lying()).toBe(before.replace(/\bI\b/, '·'));
  });

  it('a hint sends the card that lay in its way back into its own room', () => {
    const board = onThePage(mount);
    const before = board.lying();
    board.tap('red');
    board.hint();
    expect(board.lying()).toBe(before.replace(/\bI\b/, '·'));
    expect(board.up().startsWith('I _ _ _')).toBe(true);
  });

  it('no room stays open once the sentence stands there', () => {
    const solved = onThePage(mount);
    for (const word of SENTENCE) solved.tap(word);
    expect(solved.lying()).toBe('· · · ·');
    solved.check();
    expect(solved.lying()).toBe('');
    const told = onThePage(mount);
    told.tap('red');
    told.show();
    expect(told.lying()).toBe('');
    expect(told.up().startsWith(SENTENCE.join(' '))).toBe(true);
  });
});
