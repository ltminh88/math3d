// The reward pop on a button leaves by itself. It used to wait for the end of its animation,
// and where a device asks for less motion no animation runs, so none ever ends and the
// "+10 XP" line stayed on the button for good.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { showQuizRewardPop } from './quiz-answer-feedback';

type Pop = {
  className: string;
  textContent: string;
  insertAdjacentHTML: () => void;
  addEventListener: () => void;
  remove: () => void;
};

describe('the reward pop on a button', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('leaves without an animation ending', () => {
    const shown: Pop[] = [];
    vi.stubGlobal('document', {
      createElement: () => {
        const pop: Pop = {
          className: '',
          textContent: '',
          insertAdjacentHTML: () => {},
          addEventListener: () => {},
          remove: () => shown.splice(shown.indexOf(pop), 1),
        };
        return pop;
      },
    });
    const button = { append: (pop: Pop) => shown.push(pop) };
    showQuizRewardPop(button as unknown as HTMLElement, { xp: 10, coins: 0 });
    expect(shown.map((pop) => pop.textContent)).toEqual(['+10 XP']);
    vi.advanceTimersByTime(2_000);
    expect(shown).toEqual([]);
  });
});
