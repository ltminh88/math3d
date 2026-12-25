import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Tap = {
  detail: number;
  clientX: number;
  clientY: number;
  timeStamp: number;
  target: { closest: (selector: string) => object | null };
};
type Hold = (event: Tap & { stopPropagation: () => void }) => void;

/** A box whose content the game, the child or a tool can scroll. */
type Box = { scrollTop: number; parentElement: null };
const box = (): Box => ({ scrollTop: 0, parentElement: null });

/** A button standing at `place` in a box, and a tap in its middle. */
function button(left: number, top: number, parentElement = box()) {
  const place = { left, right: left + 200, top, bottom: top + 48 };
  const marks = new Map<string, string>();
  const element = {
    parentElement,
    textContent: 'Tiếp theo',
    getBoundingClientRect: () => ({ ...place }) as DOMRect,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string, value: string) => marks.set(name, value),
    removeAttribute: (name: string) => marks.delete(name),
  };
  return {
    element,
    rests: () => marks.get('aria-disabled') === 'true',
    move: (down: number): void => {
      place.top += down;
      place.bottom += down;
    },
    tap: (timeStamp: number, detail = 1): Tap => ({
      detail,
      clientX: left + 100,
      clientY: place.top + 24,
      timeStamp,
      target: { closest: () => element },
    }),
  };
}

/** Two answers, one under the other, in a box that scrolls. */
function answersInABox() {
  const around = box();
  const answers = [button(100, 200, around), button(100, 260, around)] as const;
  return {
    answers,
    scroll: (down: number): void => {
      around.scrollTop += down;
      for (const answer of answers) answer.move(-down);
    },
  };
}

/** The screen a child plays on, with the guard on it: whether a tap gets through to its button. */
function screen(shown: ReadonlyArray<{ element: object }> = []) {
  const held = new Set<Hold>();
  const root = {
    querySelectorAll: () => shown.map(({ element }) => element),
    addEventListener: (_type: string, hold: Hold) => held.add(hold),
    removeEventListener: (_type: string, hold: Hold) => held.delete(hold),
  };
  restDoubleTaps(root as unknown as HTMLElement);
  return (tap: Tap): boolean => {
    const stopPropagation = vi.fn();
    for (const hold of held) hold({ ...tap, stopPropagation });
    return stopPropagation.mock.calls.length === 0;
  };
}

// The "next" button of a finished question, the first answer of the new one standing where it
// stood, and an answer elsewhere on the screen.
const NEXT = button(100, 500);
const ANSWER_UNDER_IT = button(100, 500);
const ANSWER_ELSEWHERE = button(100, 200);

/** The browser tells whoever watches a page of a change before it does anything else. */
const watching = new Set<() => void>();
const theScreenHasChanged = (): void => {
  for (const tell of watching) tell();
};
class Watcher {
  constructor(private readonly tell: () => void) {}
  observe(): void {
    watching.add(this.tell);
  }
  disconnect(): void {
    watching.delete(this.tell);
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('MutationObserver', Watcher);
  watching.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('two taps in quick succession on one screen', () => {
  it('the second counts for nothing when it lands where the first did, on a button just shown', () => {
    const takes = screen();
    expect(takes(NEXT.tap(1_000))).toBe(true);
    expect(takes(ANSWER_UNDER_IT.tap(1_100))).toBe(false);
    // The tap that counted for nothing does not start the wait again.
    expect(takes(ANSWER_UNDER_IT.tap(1_200))).toBe(true);
  });

  it('the second counts at once when it lands somewhere else', () => {
    const takes = screen();
    expect(takes(NEXT.tap(1_000))).toBe(true);
    expect(takes(ANSWER_ELSEWHERE.tap(1_050))).toBe(true);
  });

  it('the same button pressed twice counts twice, as a number with the same digit twice', () => {
    const takes = screen();
    expect(takes(NEXT.tap(1_000))).toBe(true);
    expect(takes(NEXT.tap(1_050))).toBe(true);
  });

  it('the same button counts for nothing when it now says something else', () => {
    const takes = screen();
    const next = button(100, 500);
    expect(takes(next.tap(1_000))).toBe(true);
    next.element.textContent = 'Về cổng';
    expect(takes(next.tap(1_100))).toBe(false);
  });

  it('a tap on the same place counts again once a moment has passed', () => {
    const takes = screen();
    expect(takes(NEXT.tap(1_000))).toBe(true);
    expect(takes(ANSWER_UNDER_IT.tap(1_151))).toBe(true);
  });

  it('the second counts for nothing on a button that the first tap has pushed under the finger', () => {
    const answer = button(100, 200);
    const hint = button(100, 260);
    const takes = screen([answer, hint]);
    expect(takes(answer.tap(1_000))).toBe(true);
    hint.move(-60);
    expect(takes(hint.tap(1_050))).toBe(false);
  });

  it('nor when a remark under the answers has pushed all of them up alike', () => {
    const answer = button(100, 200);
    const nextAnswer = button(100, 260);
    const takes = screen([answer, nextAnswer]);
    expect(takes(answer.tap(1_000))).toBe(true);
    for (const pushed of [answer, nextAnswer]) pushed.move(-60);
    theScreenHasChanged();
    expect(nextAnswer.rests()).toBe(true);
    expect(takes(nextAnswer.tap(1_050))).toBe(false);
  });

  it('nor when the game has scrolled the answers to show its remark', () => {
    const { answers, scroll } = answersInABox();
    const takes = screen(answers);
    expect(takes(answers[0].tap(1_000))).toBe(true);
    scroll(60);
    theScreenHasChanged();
    expect(takes(answers[1].tap(1_050))).toBe(false);
  });

  it('counts at once on a button that somebody has scrolled there after the first tap', () => {
    const { answers, scroll } = answersInABox();
    const takes = screen(answers);
    expect(takes(answers[0].tap(1_000))).toBe(true);
    theScreenHasChanged();
    scroll(60);
    expect(takes(answers[1].tap(1_050))).toBe(true);
  });

  it('also when the first tap changed nothing, or something else changes meanwhile', () => {
    const { answers, scroll } = answersInABox();
    const takes = screen(answers);
    expect(takes(answers[0].tap(1_000))).toBe(true);
    scroll(60);
    vi.advanceTimersByTime(40);
    expect(answers[1].rests()).toBe(false);
    expect(takes(answers[1].tap(1_050))).toBe(true);
    theScreenHasChanged();
    scroll(-60);
    theScreenHasChanged();
    expect(answers[0].rests()).toBe(false);
    expect(takes(answers[0].tap(1_100))).toBe(true);
  });

  it('a key counts at once, and does not hold back the tap after it', () => {
    const takes = screen();
    expect(takes(NEXT.tap(1_000))).toBe(true);
    expect(takes(ANSWER_UNDER_IT.tap(1_050, 0))).toBe(true);

    const afterKey = screen();
    expect(afterKey(NEXT.tap(1_000, 0))).toBe(true);
    expect(afterKey(ANSWER_UNDER_IT.tap(1_050))).toBe(true);
  });
});

describe('a button that comes up under the finger', () => {
  it('says that it rests for as long as a tap on it counts for nothing', () => {
    const next = button(100, 500);
    const answer = button(100, 500);
    const shown = [next];
    const takes = screen(shown);
    takes(next.tap(1_000));
    shown.splice(0, 1, answer);
    vi.advanceTimersByTime(40);
    expect(answer.rests()).toBe(true);
    vi.advanceTimersByTime(120);
    expect(answer.rests()).toBe(false);
  });

  it('says so at once, before anyone can ask it', () => {
    const next = button(100, 500);
    const answer = button(100, 500);
    const shown = [next];
    const takes = screen(shown);
    takes(next.tap(1_000));
    shown.splice(0, 1, answer);
    theScreenHasChanged();
    expect(answer.rests()).toBe(true);
    vi.advanceTimersByTime(160);
    expect([answer.rests(), watching.size]).toEqual([false, 0]);
  });

  it('leaves alone the button that was pressed and every button standing elsewhere', () => {
    const next = button(100, 500);
    const answer = button(100, 200);
    const takes = screen([next, answer]);
    takes(next.tap(1_000));
    vi.advanceTimersByTime(40);
    expect([next.rests(), answer.rests()]).toEqual([false, false]);
  });

  it('takes taps again as soon as the finger has pressed somewhere else', () => {
    const next = button(100, 500);
    const answer = button(100, 500);
    const other = button(100, 200);
    const shown = [next, other];
    const takes = screen(shown);
    takes(next.tap(1_000));
    shown.splice(0, 1, answer);
    vi.advanceTimersByTime(40);
    takes(other.tap(1_045));
    expect(answer.rests()).toBe(false);
  });
});
