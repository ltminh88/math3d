// An English question that was touched stays where it stood while remarks, hints and meanings open.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { putRight } from '../kit/put-right';
import { keepQuestionsInPlace } from './question-keeps-its-place';

/** What the layout does, in px of the screen: the question stands in the middle of its room, on an
    iPad at the top of it, and the words under the room take `remark` px of it. */
const layout = {
  room: 100,
  roomHeight: 400,
  remark: 0,
  height: 200,
  overAnswers: 50,
  answersHigh: 60,
  scrolled: 0,
  stands: 'safe center',
  /** By so much an emoji is higher than its line, and sticks out under the question. */
  sticksOut: 0,
};
const AS_ASKED = { ...layout };
const SOUND_IS_OFF = 'Sound is off';
/** 100 + (400 - 200) / 2, and the lines above the answers. */
const ANSWERS_AS_ASKED = 250;

/** The two observers: what changes in the run itself, and the size of the room. The first one hears
    of every change, those of its own making too. */
let inTheRun: (() => void)[] = [];
let ofTheRoom: (() => void)[] = [];
let unheard = 0;
function hear(): void {
  for (let rounds = 0; unheard > 0; rounds += 1) {
    if (rounds === 5) throw new Error('the observer of the run never comes to rest');
    unheard = 0;
    for (const tell of inTheRun) tell();
  }
}
const getComputedStyle = (part: unknown) => ({
  justifyContent: part === itemArea ? layout.stands : 'normal',
});
let view = { innerWidth: 390, innerHeight: 797, getComputedStyle };
/** A piece of text in the line of remarks; a copy of it says the same. */
interface Words {
  readonly text: string;
  cloneNode(): Words;
}
const saying = (text: string): Words => ({ text, cloneNode: () => saying(text) });
let words: Words[] = [];
let nextButton = { hidden: true };

const rect = (top: number, height: number) => ({ top, height, bottom: top + height });
/** A line that the sound is off takes as much room as half a remark. */
const roomNow = (): number => {
  const taken = words.length === 0 ? 0 : words[0]?.text === SOUND_IS_OFF ? 0.5 : 1;
  return layout.roomHeight - taken * layout.remark;
};

/** The empty room that is asked for above the question and below it; the sheet gives no more of it
    than is free, and what is asked for below comes first. */
let asksFor = new Map<string, string>();
let writes = 0;
const style = {
  setProperty(name: string, to: string): void {
    if (asksFor.get(name) === to) return;
    asksFor.set(name, to);
    writes += 1;
    unheard += 1;
  },
};
const askedFor = (side: 'above' | 'below'): number =>
  Number.parseFloat(asksFor.get(`--room-${side}`) ?? '0');
const given = (): { above: number; below: number } => {
  const free = Math.max(0, roomNow() - layout.height);
  const below = Math.min(free, askedFor('below'));
  return { above: Math.min(free - below, askedFor('above')), below };
};

class Question {
  isConnected = true;
  /** How its answers lie in the page: in a box below other lines, as they do most of the time,
   * in none at all, or in one that is dissolved so that a button can stand among those lines. */
  constructor(private readonly answersLie: 'in a box' | 'bare' | 'dissolved' = 'in a box') {}
  private top(): number {
    const { above, below } = given();
    const over = roomNow() - layout.height - above - below;
    const middle = layout.stands.includes('center') ? over / 2 : 0;
    return layout.room + above + middle - layout.scrolled;
  }
  getBoundingClientRect = () => rect(this.top(), layout.height);
  answers = {
    getBoundingClientRect: () =>
      this.nothingSeen ? rect(0, 0) : rect(this.top() + layout.overAnswers, 100),
    children: [] as object[],
  };
  nothingSeen = false;
  /** A dissolved box has no size, nor has a part that is hidden; here the cards lie in a second
   * dissolved box, and the button under them comes first in the page. */
  private dissolved = {
    getBoundingClientRect: () => rect(0, 0),
    children: [
      { getBoundingClientRect: () => rect(0, 0), children: [] },
      {
        getBoundingClientRect: () =>
          this.nothingSeen
            ? rect(0, 0)
            : rect(this.top() + layout.overAnswers + layout.answersHigh, 40),
        children: [],
      },
      { getBoundingClientRect: () => rect(0, 0), children: [this.answers] },
    ],
  };
  querySelector = (what: string) => {
    if (what !== '.english-widget__body' || this.answersLie === 'bare') return null;
    return this.answersLie === 'dissolved' ? this.dissolved : this.answers;
  };
}

let asked: Question | null = null;
class Run extends EventTarget {
  get scrollTop(): number {
    return layout.scrolled;
  }
  set scrollTop(to: number) {
    layout.scrolled = to;
  }
}
let root = new Run();
const itemArea = {
  style,
  querySelector: (what: string) => (what === '.english-widget' ? asked : null),
  get clientHeight(): number {
    return roomNow();
  },
  /** What sticks out at the lower end makes the room scroll, what does so at the upper end never. */
  get scrollHeight(): number {
    const { bottom } = (asked as Question).getBoundingClientRect();
    const lowest = bottom + layout.scrolled + layout.sticksOut - layout.room;
    return Math.round(Math.max(roomNow(), lowest));
  },
};
const feedback = {
  get childNodes(): Words[] {
    return words;
  },
  /** With fewer words there is less to scroll, as on a page. */
  replaceChildren(...to: Words[]): void {
    words = to;
    unheard += 1;
    if (to.length === 0) layout.scrolled = 0;
  },
};

const touch = (how = 'pointerdown'): boolean => root.dispatchEvent(new Event(how));
/** Something opens or closes in the run, and its observer speaks before anything is drawn. */
function change(to: Partial<typeof layout>): void {
  Object.assign(layout, to);
  unheard += 1;
  hear();
}
/** The room gets another size from outside, which only its own observer tells. */
function resize(to: Partial<typeof layout>): void {
  Object.assign(layout, to);
  for (const tell of ofTheRoom) tell();
  hear();
}
function say(remark: number): void {
  words = [saying('Not quite. '), saying('Try again!')];
  change({ remark });
}
/** The device is turned: only the size of the room tells. */
function turn(to: Partial<typeof view>, room: Partial<typeof layout>): void {
  Object.assign(view, to);
  resize(room);
}
const answersAt = (): number => (asked as Question).answers.getBoundingClientRect().top;
const start = (doc: unknown = { defaultView: view }): void =>
  keepQuestionsInPlace(
    { root, itemArea, feedback, nextButton } as unknown as Parameters<
      typeof keepQuestionsInPlace
    >[0],
    doc as Document,
  );

beforeEach(() => {
  Object.assign(layout, AS_ASKED);
  inTheRun = [];
  ofTheRoom = [];
  unheard = 0;
  asksFor = new Map();
  writes = 0;
  view = { innerWidth: 390, innerHeight: 797, getComputedStyle };
  words = [];
  nextButton = { hidden: true };
  root = new Run();
  asked = new Question();
  const observerThat = (joins: (tell: () => void) => void) =>
    class {
      constructor(private readonly tell: () => void) {}
      observe() {
        joins(this.tell);
      }
      takeRecords() {
        unheard = 0;
      }
    };
  vi.stubGlobal(
    'MutationObserver',
    observerThat((tell) => inTheRun.push(tell)),
  );
  vi.stubGlobal(
    'ResizeObserver',
    observerThat((tell) => ofTheRoom.push(tell)),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe('an English question in a level', () => {
  it('stands in the middle until it is touched, however late a picture arrives', () => {
    start();
    change({ height: 300 });
    expect(answersAt()).toBe(200);
    expect(writes).toBe(0);
  });

  for (const how of ['pointerdown', 'click', 'keydown'])
    it(`stays where it stood at the first ${how} when a remark takes some of its room`, () => {
      start();
      touch(how);
      say(24);
      expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    });

  it('stays to the pixel', () => {
    start();
    touch();
    say(2);
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  it('stays when a line opens under the board, and when it closes again', () => {
    start();
    touch();
    change({ height: 240 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    change({ height: 180 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    change({ height: 200 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    expect([...asksFor.values()]).toEqual(['0px', '0px']);
  });

  it('keeps its answers when the lines above them go', () => {
    start();
    touch();
    change({ height: 150, overAnswers: 0 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  it('stays when the whole panel grows upwards for a taller board', () => {
    start();
    touch();
    resize({ room: 20, roomHeight: 480, height: 290 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  it('rises by what its room lacks below, never over the remark', () => {
    start();
    touch();
    say(24);
    change({ height: 320 });
    // The room ends at 476 px now.
    expect(answersAt()).toBe(476 - 320 + 50);
    change({ height: 373 });
    expect(answersAt()).toBe(476 - 373 + 50);
    // Too high for its room, it sticks out above and below as it does without a remark.
    change({ height: 460 });
    expect(answersAt()).toBe(100 + (376 - 460) / 2 + 50);
  });

  for (const height of [262, 270, 276])
    it(`goes before the room that is kept free under it, ${height} px high`, () => {
      start();
      touch();
      say(24);
      change({ height });
      // The room ends at 476 px now: the highest one just fits where it stood.
      expect(answersAt()).toBe(ANSWERS_AS_ASKED);
      expect(asksFor.get('--room-below')).toBe(`${Math.min(8, 476 - 200 - height)}px`);
    });

  it('keeps room free under it where there is enough, for another window', () => {
    start();
    touch();
    say(24);
    expect(asksFor.get('--room-below')).toBe('8px');
    // Nothing tells of the new size yet, and the question is as high as before.
    layout.sticksOut = 6;
    layout.roomHeight = 200 + 24 + 8;
    expect(itemArea.scrollHeight).toBe(itemArea.clientHeight);
  });

  it('makes its room no longer than that is, whatever sticks out under it', () => {
    start();
    touch();
    say(24);
    for (const height of [276, 270])
      for (const sticksOut of [7, 8, 13]) {
        change({ height, sticksOut });
        expect(itemArea.scrollHeight).toBe(itemArea.clientHeight);
        expect(answersAt()).toBe(ANSWERS_AS_ASKED - (height + sticksOut - 276));
        change({ height: 200 });
        expect(answersAt()).toBe(ANSWERS_AS_ASKED);
      }
  });

  it('hears that something sticks out under it although it has not moved', () => {
    start();
    touch();
    say(24);
    change({ height: 276 });
    change({ sticksOut: 6 });
    expect(itemArea.scrollHeight).toBe(itemArea.clientHeight);
  });

  it('lets a room that is too low anyway scroll as it does without being held', () => {
    start();
    touch();
    say(24);
    change({ height: 400, sticksOut: 6 });
    // (376 - 400) / 2 px over the upper end, and as many under the lower one.
    expect(answersAt()).toBe(100 - 12 + 50);
    expect(itemArea.scrollHeight - itemArea.clientHeight).toBe(12 + 6);
  });

  it('needs no room under it when it is pushed up', () => {
    start();
    touch();
    // Its answers sink as lines come above them; 44 px are free, and 40 of them lift it.
    change({ height: 356, overAnswers: 148 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  it('is put right at once for a board in it that is about to measure where it stands', () => {
    start();
    touch();
    words = [saying('A card is in its place now.')];
    layout.remark = 24;
    putRight(root as unknown as HTMLElement);
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  it('sinks by what its room lacks above, never over the heading', () => {
    start();
    touch();
    change({ height: 160 });
    change({ room: 220, roomHeight: 280 });
    expect(answersAt()).toBe(220 + 50);
  });

  it('is not dragged along when the child scrolls', () => {
    start();
    touch();
    change({ scrolled: 40 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED - 40);
    expect(writes).toBe(0);
  });

  it('takes the middle again once it is over', () => {
    start();
    touch();
    say(24);
    nextButton.hidden = false;
    change({ height: 240 });
    // 100 + (400 - 24 - 240) / 2, and the lines above the answers.
    expect(answersAt()).toBe(218);
  });

  it('leaves the next question in the middle until that one is touched', () => {
    start();
    touch();
    change({ height: 240 });
    const solved = asked as Question;
    solved.isConnected = false;
    asked = new Question();
    change({ height: 300 });
    expect(answersAt()).toBe(200);
    writes = 0;
    change({ height: 320 });
    expect(answersAt()).toBe(190);
    expect(writes).toBe(0);
    touch();
    change({ height: 340 });
    expect(answersAt()).toBe(190);
  });

  it('keeps the place of the first touch, not of the last one', () => {
    start();
    touch();
    change({ height: 330 });
    touch();
    change({ height: 200 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  for (const sideways of [{ innerWidth: 797 }, { innerHeight: 390 }])
    it(`stands after a turn as if nothing had been said yet, and so after the turn back ${JSON.stringify(sideways)}`, () => {
      const upright = { ...view };
      start();
      touch();
      say(24);
      turn(sideways, { room: 40, roomHeight: 300 });
      // 40 + (300 - 200) / 2, and the lines above the answers.
      expect(answersAt()).toBe(140);
      change({ height: 215 });
      expect(answersAt()).toBe(140);
      turn(upright, { room: 100, roomHeight: 400, height: 200 });
      expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    });

  it('stands after two turns under the line that the sound is off, as it did when touched', () => {
    const upright = { ...view };
    words = [saying(SOUND_IS_OFF)];
    layout.remark = 24;
    // 100 + (400 - 12 - 200) / 2, and the lines above the answers.
    const underTheLine = 244;
    start();
    expect(answersAt()).toBe(underTheLine);
    touch();
    say(24);
    expect(answersAt()).toBe(underTheLine);
    turn({ innerWidth: 797 }, { room: 40, roomHeight: 300 });
    turn(upright, { room: 100, roomHeight: 400 });
    expect(answersAt()).toBe(underTheLine);
    expect(words.map(({ text }) => text)).toEqual(['Not quite. ', 'Try again!']);
  });

  it('gives the remark and the scrolled way back after a turn', () => {
    start();
    touch();
    say(24);
    change({ scrolled: 30 });
    turn({ innerWidth: 797 }, { room: 40, roomHeight: 300 });
    expect(words.map(({ text }) => text)).toEqual(['Not quite. ', 'Try again!']);
    expect(layout.scrolled).toBe(30);
    expect(answersAt()).toBe(140 - 30);
  });

  it('is written only when something moves it, and not for less than half a pixel', () => {
    start();
    touch();
    say(24);
    writes = 0;
    change({});
    change({ remark: 23.6 });
    expect(writes).toBe(0);
  });

  it('stays where it stood at the top of its room too, as on an iPad', () => {
    layout.stands = 'flex-start';
    start();
    touch();
    change({ height: 170, overAnswers: 20 });
    expect(answersAt()).toBe(150);
  });

  it('is held by its own top when it has no lines above its answers', () => {
    asked = new Question('bare');
    start();
    touch();
    say(24);
    expect(asked.getBoundingClientRect().top).toBe(200);
  });

  it('is held by the highest of its answers when they have no box of their own', () => {
    asked = new Question('dissolved');
    start();
    touch();
    say(24);
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    change({ height: 150, overAnswers: 0 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
    // The button under them sinks as they get higher, and does not count.
    change({ height: 190, answersHigh: 100 });
    expect(answersAt()).toBe(ANSWERS_AS_ASKED);
  });

  it('is held by its own top while none of its answers can be seen', () => {
    asked = new Question('dissolved');
    asked.nothingSeen = true;
    start();
    touch();
    say(24);
    expect(asked.getBoundingClientRect().top).toBe(200);
  });

  it('is left alone on a page without a window, and with nothing asked yet', () => {
    start({ defaultView: null });
    expect([...inTheRun, ...ofTheRoom]).toHaveLength(0);
    start();
    asked = null;
    touch();
    expect(() => change({ height: 240 })).not.toThrow();
  });
});
