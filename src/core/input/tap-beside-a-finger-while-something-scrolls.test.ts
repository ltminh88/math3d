// A finger that comes down on a gliding list is there to stop it. But the game scrolls as well, to
// show the next step of a question, and so does a thumb that trembles where it rests: a child who
// typed on with the other hand lost digits then. And on an iPad a list glides on when a finger comes
// down beside it: the one that stops it later must not press what has come under it.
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

function aPage() {
  const ears = new Map<string, Ear[]>();
  const tell = (type: string, event: object): void => {
    for (const ear of ears.get(type) ?? []) ear(event);
  };
  const tellClick = (click: object): void => tell('click', click);
  const inList = new FakeButton(tellClick);
  const besideIt = new FakeButton(tellClick);
  const list = { contains: (thing: unknown) => thing === inList };
  let under = inList;
  countTapsBesideARestingFinger({
    addEventListener: (type: string, ear: Ear, options: { capture?: boolean } = {}) => {
      // A list tells of its scrolling only who listens before it does.
      if (type === 'scroll' && !options.capture) return;
      ears.set(type, [...(ears.get(type) ?? []), ear]);
    },
    elementFromPoint: () => under,
  } as unknown as Document);
  let onGlass: { identifier: number }[] = [];
  const cameDownOn = new Map<number, FakeButton>();
  const hears = (type: string, at: number, more: object = {}): void => {
    vi.advanceTimersByTime(at - performance.now());
    tell(type, { timeStamp: at, touches: onGlass, ...more });
  };
  /** Finger number `identifier`, so many pixels below where it came down. */
  const finger = (identifier: number, below: number) => ({
    identifier,
    target: cameDownOn.get(identifier),
    clientX: 100,
    clientY: 100 + below,
  });
  const down = (at: number, identifier: number, on = besideIt): void => {
    cameDownOn.set(identifier, on);
    onGlass.push({ identifier });
    hears('touchstart', at, { changedTouches: [finger(identifier, 0)] });
  };
  const goes =
    (type: string) =>
    (at: number, identifier: number, below = 0): void => {
      onGlass = onGlass.filter((one) => one.identifier !== identifier);
      hears(type, at, { changedTouches: [finger(identifier, below)] });
    };
  const up = goes('touchend');
  return {
    inList,
    down,
    up,
    isTaken: goes('touchcancel'),
    move: (at: number, identifier: number, below: number) =>
      hears('touchmove', at, { changedTouches: [finger(identifier, below)] }),
    /** The list moves by a bit, whoever moves it. */
    scrolls: (at: number) => hears('scroll', at, { target: list }),
    pressesAKey: (at: number) => hears('click', at, { isTrusted: true, detail: 0 }),
    /** The other hand taps a button; whether that has pressed it. */
    tapCounts: (at: number, identifier: number, on = besideIt): boolean => {
      under = on;
      const before = on.clicks;
      down(at, identifier, on);
      up(at + 80, identifier);
      vi.advanceTimersByTime(1);
      return on.clicks > before;
    },
  };
}
type Page = ReturnType<typeof aPage>;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('MouseEvent', class {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** One finger rests beside the list, another one flings it; it glides on until `until`. */
function aGlidingList(until: number, goes: 'up' | 'isTaken' = 'up'): Page {
  const page = aPage();
  page.down(0, 1);
  page.down(600, 2, page.inList);
  page.move(640, 2, 80);
  page.scrolls(645);
  page[goes](700, 2, 160);
  for (let at = 720; at <= until; at += 20) page.scrolls(at);
  return page;
}

it.each(['up', 'isTaken'] as const)(
  'a finger stops a list that glides since another one has gone (%s) and presses nothing',
  (goes) => {
    const page = aGlidingList(980, goes);
    expect(page.tapCounts(1_000, 3, page.inList)).toBe(false);
    expect(page.tapCounts(1_500, 4, page.inList), 'the list lies still').toBe(true);
  },
);

it('only the finger that stops the list is lost: it lies still from then on', () => {
  const page = aGlidingList(980);
  expect(page.tapCounts(1_000, 3, page.inList)).toBe(false);
  page.scrolls(1_090);
  expect(page.tapCounts(1_100, 4, page.inList), 'the game scrolls it').toBe(true);
});

it.each<[string, (page: Page) => void]>([
  [
    'has moved and trembles now',
    (page) => {
      page.move(890, 1, 60);
      page.move(900, 1, 61);
    },
  ],
  ['takes hold of the tablet', (page) => page.down(890, 5)],
  ['taps a button', (page) => expect(page.tapCounts(890, 5)).toBe(true)],
  ['presses a key', (page) => page.pressesAKey(890)],
])('a finger beside the list that %s does not stop it', (_what, does) => {
  const page = aGlidingList(880);
  does(page);
  page.scrolls(1_290);
  expect(page.tapCounts(1_300, 6, page.inList), 'this one stops it').toBe(false);
  expect(page.tapCounts(1_700, 7, page.inList), 'the list lies still').toBe(true);
});

it.each([
  ['in', (page: Page) => page.inList],
  ['beside', () => undefined],
])(
  'a tap %s a list counts, and so does the next one while the game scrolls on',
  (_where, button) => {
    const page = aGlidingList(980);
    expect(page.tapCounts(1_400, 3, button(page))).toBe(true);
    for (let at = 1_500; at <= 1_600; at += 20) page.scrolls(at);
    expect(page.tapCounts(1_610, 4, page.inList)).toBe(true);
  },
);

it('a tap flings nothing, though the game scrolls on before its click is made', () => {
  const page = aGlidingList(980);
  page.down(1_400, 3, page.inList);
  page.up(1_480, 3);
  page.scrolls(1_480);
  expect(page.tapCounts(1_490, 4, page.inList)).toBe(true);
});

it('a tap counts beside a thumb that has scrolled a list and trembles on it now', () => {
  const page = aPage();
  page.down(0, 1, page.inList);
  page.move(100, 1, 60);
  page.scrolls(110);
  page.move(980, 1, 61);
  page.scrolls(985);
  expect(page.tapCounts(1_000, 2, page.inList)).toBe(true);
});

it('a list does not glide while a thumb lies on it, though another finger has let go of it', () => {
  const page = aPage();
  page.down(0, 1, page.inList);
  page.down(600, 2, page.inList);
  page.up(700, 2, 160);
  page.scrolls(980);
  expect(page.tapCounts(1_000, 3, page.inList)).toBe(true);
});
