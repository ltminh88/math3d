// Which pictures of the first-sound board carry which mark, on the fake DOM. The colours of the
// marks are checked in a browser: tests/e2e/first-sound-board-marks-answers.spec.ts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SameInitialSoundItem } from '../../english/english-types';
import { FakeElement } from '../../levels/shared/level-controller-test-harness';
import { mountInitialSoundGrid } from './initial-sound-grid';

const item: SameInitialSoundItem = {
  kind: 'same-initial-sound',
  skillId: 'en-initial-sound-match',
  source: 'own',
  sound: 'c',
  choices: [
    { word: 'cat', picture: '🐱' },
    { word: 'dog', picture: '🐶' },
    { word: 'car', picture: '🚗' },
    { word: 'fish', picture: '🐟' },
  ],
  answers: ['cat', 'car'],
};

/** The shared fake element keeps no class names; this board reads its own marks back. */
class BoardElement extends FakeElement {
  readonly names = new Set<string>();
  override readonly classList = {
    add: vi.fn((...names: string[]) => {
      for (const name of names) this.names.add(name);
    }),
    remove: vi.fn((...names: string[]) => {
      for (const name of names) this.names.delete(name);
    }),
    toggle: vi.fn(),
    contains: (name: string) => this.names.has(name),
  };
  removeAttribute(): void {}
}

function mount() {
  const els: BoardElement[] = [];
  const doc = {
    createElement: () => {
      const el = new BoardElement();
      els.push(el);
      return el;
    },
  };
  const widget = mountInitialSoundGrid(
    item,
    {
      onAttempt: (attempt) => ({
        correct:
          attempt.kind === 'same-initial-sound' &&
          [...attempt.words].sort().join() === [...item.answers].sort().join(),
        reveal: false,
      }),
      onSolved: vi.fn(),
    },
    { glosses: [], doc: doc as unknown as Document },
  );
  const pictures = els.filter((el) => el.dataset.choiceIndex !== undefined);
  const check = els.find((el) => el.names.has('english-check'));
  return {
    widget,
    tap: (word: string) =>
      pictures[item.choices.findIndex((choice) => choice.word === word)]?.click(),
    check: () => check?.click(),
    marked: (mark: string) =>
      item.choices.filter((_, i) => pictures[i]?.names.has(mark)).map((choice) => choice.word),
  };
}

describe('the marks on the first-sound board', () => {
  afterEach(() => vi.restoreAllMocks());

  it('marks only the chosen pictures that do not belong', () => {
    const board = mount();
    board.tap('cat');
    board.tap('fish');
    board.check();
    expect(board.marked('wrong')).toEqual(['fish']);
    expect(board.marked('selected')).toEqual(['cat', 'fish']);
  });

  it('marks nothing when the chosen pictures are right and one is missing', () => {
    const board = mount();
    board.tap('cat');
    board.check();
    expect(board.marked('wrong')).toEqual([]);
  });

  it('tells which chosen picture was wrong when the board shows the answer', () => {
    const board = mount();
    board.tap('cat');
    board.tap('dog');
    board.widget.revealAnswer();
    expect(board.marked('correct')).toEqual(['cat', 'car']);
    expect(board.marked('wrong')).toEqual(['dog']);
  });

  it('a picture that a hint takes away is no longer shown as chosen', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const board = mount();
    board.tap('fish');
    board.widget.helpOnce();
    expect(board.marked('eliminated')).toEqual(['fish']);
    expect(board.marked('selected')).toEqual([]);
  });
});
