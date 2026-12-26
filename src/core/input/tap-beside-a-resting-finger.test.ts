// What the browser test cannot bring about: a browser that makes the click after all, a finger whose
// button leaves the page, a screen that refuses the click, Safari's stamps, a page that is busy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countTapsBesideARestingFinger } from './tap-beside-a-resting-finger';

type Ear = (event: unknown) => void;

class FakeButton {
  disabled = false;
  clicks = 0;
  heard: object | null = null;
  closest(selector: string): FakeButton | null {
    return selector === 'button' || (selector === ':disabled' && this.disabled) ? this : null;
  }
  dispatchEvent(event: object): void {
    this.clicks++;
    this.heard = event;
  }
}

/** The pad a child draws a letter on. */
const tracingPad = { closest: (selector: string) => (selector === '.trace-pad' ? {} : null) };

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
  /** The page hears of it at `at`; the event carries that time, or the `timeStamp` in `more`. */
  const hears = (type: string, at: number, changedTouches: FakeFinger[], more: object) => {
    vi.advanceTimersByTime(at - performance.now());
    page.send(type, { timeStamp: at, touches: onGlass, changedTouches, ...more });
  };
  const down = (at: number, came: FakeFinger, more: object = {}) => {
    onGlass.push(came);
    hears('touchstart', at, [came], more);
  };
  const move = (at: number, moved: FakeFinger) => hears('touchmove', at, [moved], {});
  const up = (at: number, gone: FakeFinger, more: object = {}) => {
    onGlass = onGlass.filter((one) => one.identifier !== gone.identifier);
    hears('touchend', at, [gone], more);
  };
  const cancel = (at: number, gone: FakeFinger) => {
    onGlass = onGlass.filter((one) => one.identifier !== gone.identifier);
    hears('touchcancel', at, [gone], {});
  };
  /** A list still glides after the finger that moved it has gone. */
  const glides = (at: number) => hears('scroll', at, [], {});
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
  return { page, answer, down, move, up, cancel, glides, browserClick, vanish };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'MouseEvent',
    class {
      constructor(
        readonly type: string,
        init: MouseEventInit,
      ) {
        Object.assign(this, init);
      }
    },
  );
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
    // Without its place or its `detail` the guard against double taps would let it through as a key.
    const place = { clientX: 100, clientY: 100, detail: 1 };
    expect(answer.heard).toMatchObject({
      type: 'click',
      bubbles: true,
      cancelable: true,
      ...place,
    });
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

  it.each([
    ['', 0],
    [' beside a third that rests', 1000],
  ])('leaves two fingers that come together alone%s', (_what, at) => {
    const { answer, down, up } = aPage();
    if (at) down(0, finger(1));
    down(at, finger(2, answer));
    down(at + 90, finger(3, answer));
    up(at + 200, finger(2, answer));
    up(at + 220, finger(3, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
  });

  it.each([2, 1])(
    'does not take a finger for resting whose button has left the page (%i)',
    (id) => {
      const { answer, down, up, vanish } = aPage();
      down(0, finger(1));
      vanish(finger(1));
      down(2000, finger(id, answer));
      up(2080, finger(id, answer));
      vi.runAllTimers();
      expect(answer.clicks, 'the browser makes this click itself').toBe(0);
    },
  );

  it('is told by the clock of the page: in Safari it can carry the time of the finger that rests', () => {
    const { answer, down, up } = aPage();
    const old = { timeStamp: 0 };
    down(0, finger(1));
    down(5000, finger(2, answer), old);
    up(5080, finger(2, answer), old);
    vi.runAllTimers();
    expect(answer.clicks).toBe(1);
    down(6000, finger(3, answer), old);
    up(9000, finger(3, answer), old);
    vi.runAllTimers();
    expect(answer.clicks, 'a hold of three seconds').toBe(1);
  });

  it('is a tap too when the page was busy and hears late that the finger has gone', () => {
    const { answer, down, up } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    up(2000, finger(2, answer), { timeStamp: 480 });
    vi.runAllTimers();
    expect(answer.clicks).toBe(1);
  });

  it('is no tap when the finger scrolled or drew and came back to where it was', () => {
    const { answer, down, move, up } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    move(440, finger(2, answer, 180));
    move(500, finger(2, answer, 101));
    up(520, finger(2, answer, 101));
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
  });

  it.each([
    ['lies there for a fifth of a second only', 200, 0, 0],
    ['has lain there a little longer', 300, 0, 1],
    ['rests, when the tap slips by a few pixels', 400, 10, 1],
    ['rests, when the finger slides a little farther', 400, 20, 0],
  ])('beside a finger that %s', (_what, at, slip, clicks) => {
    const { answer, down, move, up } = aPage();
    down(0, finger(1));
    down(at, finger(2, answer));
    move(at + 40, finger(2, answer, 100 + slip));
    move(at + 60, finger(2, answer));
    up(at + 80, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(clicks);
  });

  it('is none when the browser takes the finger away', () => {
    const { answer, down, cancel } = aPage();
    down(0, finger(1));
    down(400, finger(2, answer));
    cancel(480, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
  });

  it('is none beside a finger that draws a letter: the heel of that hand touches the glass too', () => {
    const { answer, down, up } = aPage();
    down(0, finger(1, tracingPad));
    down(900, finger(2, answer));
    up(1000, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
    // A tap on the pad itself, beside a thumb that holds the tablet, draws.
    up(1100, finger(1, tracingPad));
    const pad = Object.assign(new FakeButton(), tracingPad);
    const { page, down: rests, up: lifts } = aPage();
    page.under = pad;
    rests(2000, finger(1));
    rests(2400, finger(2, pad));
    lifts(2480, finger(2, pad));
    vi.runAllTimers();
    expect(pad.clicks).toBe(1);
  });

  it('is none when the finger has only stopped a list that was gliding', () => {
    const { answer, down, up, glides } = aPage();
    down(0, finger(1));
    glides(980);
    down(1000, finger(2, answer));
    up(1080, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(0);
    down(1500, finger(3, answer));
    up(1580, finger(3, answer));
    vi.runAllTimers();
    expect(answer.clicks, 'the list lies still').toBe(1);
  });

  it('counts beside a thumb that steers with the stick', () => {
    const { answer, down, move, up } = aPage();
    down(0, finger(1));
    move(300, finger(1, null, 160));
    down(400, finger(2, answer));
    move(430, finger(1, null, 60));
    up(480, finger(2, answer));
    vi.runAllTimers();
    expect(answer.clicks).toBe(1);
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
    page.under = answer;
    down(2000, finger(4, answer));
    up(2080, finger(4, answer));
    // What else listened to the finger has brought up the next question.
    page.under = other;
    vi.runAllTimers();
    expect([answer.clicks, other.clicks]).toEqual([0, 0]);
  });
});
