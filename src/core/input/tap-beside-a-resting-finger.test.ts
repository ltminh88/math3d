// What the browser test cannot bring about: a browser that makes the click after all, a finger whose
// button leaves the page, a screen that refuses the click.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countTapsBesideARestingFinger } from './tap-beside-a-resting-finger';

type Ear = (event: unknown) => void;

class FakeButton {
  disabled = false;
  clicks = 0;
  closest(selector: string): FakeButton | null {
    return selector === 'button' || (selector === ':disabled' && this.disabled) ? this : null;
  }
  dispatchEvent(): void {
    this.clicks++;
  }
}

class FakePage {
  under: FakeButton | null = null;
  private readonly ears = new Map<string, Ear[]>();
  addEventListener(type: string, ear: Ear): void {
    this.ears.set(type, [...(this.ears.get(type) ?? []), ear]);
  }
  elementFromPoint(): FakeButton | null {
    return this.under;
  }
  send(type: string, event: object): void {
    for (const ear of this.ears.get(type) ?? []) ear(event);
  }
}

const finger = (identifier: number, target: unknown = null, clientX = 100) => ({
  identifier,
  target,
  clientX,
  clientY: 100,
});
type FakeFinger = ReturnType<typeof finger>;

function aPage() {
  const page = new FakePage();
  const answer = new FakeButton();
  page.under = answer;
  countTapsBesideARestingFinger(page as unknown as Document);
  let onGlass: FakeFinger[] = [];
  const down = (timeStamp: number, ...came: FakeFinger[]) => {
    onGlass.push(...came);
    page.send('touchstart', { timeStamp, touches: onGlass, changedTouches: came });
  };
  const up = (timeStamp: number, gone: FakeFinger, more: object = {}) => {
    onGlass = onGlass.filter((one) => one.identifier !== gone.identifier);
    page.send('touchend', { timeStamp, touches: onGlass, changedTouches: [gone], ...more });
  };
  const browserClick = (detail = 1) => {
    const event = {
      isTrusted: true,
      detail,
      timeStamp: performance.now(),
      preventDefault: vi.fn(),
      stopImmediatePropagation: vi.fn(),
    };
    page.send('click', event);
    return event.stopImmediatePropagation.mock.calls.length === 0;
  };
  /** The finger's button leaves the page: its end is never told. */
  const vanish = (gone: FakeFinger) => {
    onGlass = onGlass.filter((one) => one.identifier !== gone.identifier);
  };
  return { page, answer, down, up, browserClick, vanish };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('MouseEvent', class {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('a tap beside a resting finger', () => {
  it('presses the button under it', () => {
    const { answer, down, up } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    up(480, finger(2, answer));
    expect(answer.clicks).toBe(0);
    vi.runAllTimers();
    expect(answer.clicks).toBe(1);
    up(900, finger(1));
    vi.runAllTimers();
    expect(answer.clicks, 'lifting the resting finger presses nothing').toBe(1);
  });

  it('counts once when the browser makes the click after all, before or after', () => {
    const { answer, down, up, browserClick } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    up(480, finger(2, answer));
    expect(browserClick(), 'the click of the browser goes through').toBe(true);
    vi.runAllTimers();
    expect(answer.clicks, 'and ours stays away').toBe(0);

    down(1000, finger(3, answer));
    up(1080, finger(3, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(1);
    expect(browserClick(), 'a late one is an echo').toBe(false);
    vi.advanceTimersByTime(1500);
    expect(browserClick(), 'a mouse beside the glass').toBe(true);
  });

  it('takes the next click for a new one after another finger, and a key for a key', () => {
    const { answer, down, up, browserClick } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    up(480, finger(2, answer));
    vi.runAllTimers();
    expect(browserClick(0), 'Enter on a button').toBe(true);
    up(600, finger(1));
    down(700, finger(4, answer));
    up(760, finger(4, answer));
    expect(browserClick()).toBe(true);
    vi.runAllTimers();
    expect(answer.clicks).toBe(1);
  });

  it('leaves two fingers that come together alone', () => {
    const { answer, down, up } = aPage();
    down(0, finger(1, answer));
    down(90, finger(2, answer));
    up(200, finger(1, answer));
    up(220, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
  });

  it('does not take a finger for resting whose button has left the page', () => {
    const { answer, down, up, vanish } = aPage();
    down(0, finger(1));
    vanish(finger(1));
    down(2000, finger(2, answer));
    up(2080, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks, 'the browser makes this click itself').toBe(0);
  });

  it.each([
    ['slides', (up: ReturnType<typeof aPage>['up'], b: FakeButton) => up(480, finger(2, b, 130))],
    ['holds long', (up: ReturnType<typeof aPage>['up'], b: FakeButton) => up(1900, finger(2, b))],
    [
      'was refused its click by the screen',
      (up: ReturnType<typeof aPage>['up'], b: FakeButton) =>
        up(480, finger(2, b), { defaultPrevented: true }),
    ],
  ])('presses nothing when the finger %s', (_what, end) => {
    const { answer, down, up } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    end(up, answer);
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
  });

  it('presses neither a disabled button nor one that has moved away', () => {
    const { page, answer, down, up } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    answer.disabled = true;
    up(480, finger(2, answer));
    const other = new FakeButton();
    down(1000, finger(3, answer));
    answer.disabled = false;
    page.under = other;
    up(1080, finger(3, answer));
    vi.runAllTimers();
    expect([answer.clicks, other.clicks]).toEqual([0, 0]);
  });
});
