// A finger that comes down on a gliding list is there to stop it. But the game scrolls as well, to
// show the next step of a question, and so does a thumb that trembles where it rests: a child who
// typed on with the other hand lost digits then.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { countTapsBesideARestingFinger } from './tap-beside-a-resting-finger';

type Ear = (event: object) => void;

class FakeButton {
  clicks = 0;
  constructor(private readonly tellPage: (click: object) => void) {}
  closest(selector: string): FakeButton | null {
    return selector === 'button' ? this : null;
  }
  dispatchEvent(click: object): void {
    this.tellPage(click);
    this.clicks++;
  }
}

const finger = (identifier: number, target: object | null = null, clientX = 100) => ({
  identifier,
  target,
  clientX,
  clientY: 100,
});
type FakeFinger = ReturnType<typeof finger>;

function aPage() {
  const ears = new Map<string, Ear[]>();
  const tell = (type: string, event: object): void => {
    for (const ear of ears.get(type) ?? []) ear(event);
  };
  const answer = new FakeButton((click) => tell('click', click));
  countTapsBesideARestingFinger({
    addEventListener: (type: string, ear: Ear, options: { capture?: boolean } = {}) => {
      // A list tells of its scrolling only who listens before it does.
      if (type === 'scroll' && !options.capture) return;
      ears.set(type, [...(ears.get(type) ?? []), ear]);
    },
    elementFromPoint: () => answer,
  } as unknown as Document);
  let onGlass: FakeFinger[] = [];
  const hears = (type: string, at: number, changedTouches: FakeFinger[] = []): void => {
    vi.advanceTimersByTime(at - performance.now());
    tell(type, { timeStamp: at, touches: onGlass, changedTouches });
  };
  const goes = (type: string) => (at: number, gone: FakeFinger) => {
    onGlass = onGlass.filter((one) => one.identifier !== gone.identifier);
    hears(type, at, [gone]);
  };
  const down = (at: number, came: FakeFinger): void => {
    onGlass.push(came);
    hears('touchstart', at, [came]);
  };
  const up = goes('touchend');
  return {
    down,
    up,
    move: (at: number, moved: FakeFinger) => hears('touchmove', at, [moved]),
    isTaken: goes('touchcancel'),
    /** Something moves by a bit, whoever moves it. */
    scrolls: (at: number) => hears('scroll', at),
    /** The other hand taps the answer; whether that has pressed it. */
    tapCounts: (at: number, identifier: number): boolean => {
      const before = answer.clicks;
      down(at, finger(identifier, answer));
      up(at + 80, finger(identifier, answer));
      vi.advanceTimersByTime(1);
      return answer.clicks > before;
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('MouseEvent', class {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(['up', 'isTaken'] as const)(
  'a finger stops a list that glides since another one has gone (%s) and presses nothing',
  (goes) => {
    const page = aPage();
    page.down(0, finger(1));
    page.down(600, finger(2));
    page.move(640, finger(2, null, 180));
    page.scrolls(645);
    page[goes](700, finger(2, null, 260));
    page.scrolls(980);
    expect(page.tapCounts(1_000, 3)).toBe(false);
    expect(page.tapCounts(1_500, 4), 'the list lies still').toBe(true);
  },
);

it('a tap counts while the game scrolls to the next step, for a child who types on', () => {
  const page = aPage();
  page.down(0, finger(1));
  expect(page.tapCounts(400, 2)).toBe(true);
  for (const at of [500, 520, 540, 560, 580, 600]) page.scrolls(at);
  expect(page.tapCounts(610, 3)).toBe(true);
});

it('a tap counts beside a thumb that has scrolled a list and trembles on it now', () => {
  const page = aPage();
  page.down(0, finger(1));
  page.move(100, finger(1, null, 160));
  page.scrolls(110);
  page.move(980, finger(1, null, 161));
  page.scrolls(985);
  expect(page.tapCounts(1_000, 2)).toBe(true);
});

it('only the finger that stops the list is lost: it lies still from then on', () => {
  const page = aPage();
  page.down(0, finger(1));
  page.down(600, finger(2));
  page.up(700, finger(2, null, 260));
  page.scrolls(980);
  expect(page.tapCounts(1_000, 3)).toBe(false);
  page.scrolls(1_090);
  expect(page.tapCounts(1_100, 4), 'the thumb trembles on the list').toBe(true);
});
