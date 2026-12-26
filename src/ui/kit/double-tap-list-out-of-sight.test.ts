// A tap on a gate's switch on the map brings up a long list of stages, most of them out of sight. An
// automated tap scrolls to its row at once and comes down in the middle of the list, where the switch
// had stood: it was taken for the second tap of a pair and lost. Such a row says that it rests.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

/** What a tap has brought up on the page, told to whoever watches it. */
const watching = new Set<() => void>();
beforeEach(() => {
  vi.useFakeTimers();
  watching.clear();
  vi.stubGlobal(
    'MutationObserver',
    class {
      constructor(private readonly tell: () => void) {}
      observe(): void {
        watching.add(this.tell);
      }
      disconnect(): void {
        watching.delete(this.tell);
      }
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const at = (top: number, bottom: number) => () =>
  ({ left: 40, right: 370, top, bottom }) as DOMRect;

/** A window of 330 px, from 490 to 820, on what is higher than that. */
const scroller = (isStageList: boolean) => ({
  scrollTop: 0,
  scrollHeight: 1000,
  clientHeight: 330,
  parentElement: null,
  getBoundingClientRect: at(490, 820),
  isStageList,
});

/** The rows of a block of stages stand in a box of their own, which scrolls nothing and hides nothing:
 *  a row may reach over its edge. */
const block = (parentElement: ReturnType<typeof scroller>) => ({
  scrollTop: 0,
  scrollHeight: 40,
  clientHeight: 40,
  parentElement,
  getBoundingClientRect: at(530, 570),
});

function row(top: number, list: ReturnType<typeof scroller>) {
  const marks = new Set<string>();
  return {
    parentElement: block(list),
    textContent: `row at ${top}`,
    getBoundingClientRect: at(top, top + 44),
    closest: (selector: string) =>
      selector === '.map-replay-list' && list.isStageList ? list : null,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string) => marks.add(name),
    removeAttribute: (name: string) => marks.delete(name),
    rests: () => marks.has('aria-disabled'),
  };
}

/** Taps a switch at the height of 650, which brings up rows in a list of stages or in another one. */
function rowsAfterATap(isStageList: boolean) {
  const list = scroller(isStageList);
  const gate = row(650, list);
  const stoodBelow = row(900, list);
  const shown = [gate, stoodBelow];
  const ears: ((event: object) => void)[] = [];
  restDoubleTaps({
    querySelectorAll: () => shown,
    addEventListener: (type: string, ear: (event: object) => void) => {
      if (type === 'click') ears.push(ear);
    },
  } as unknown as HTMLElement);
  const click = { detail: 1, clientX: 270, clientY: 672, timeStamp: 1_000, eventPhase: 1 };
  for (const ear of ears) ear({ ...click, target: { closest: () => gate } });
  const [above, inSight, cutOff, below] = [420, 520, 800, 870].map((top) => row(top, list)) as [
    typeof gate,
    typeof gate,
    typeof gate,
    typeof gate,
  ];
  shown.push(above, inSight, cutOff, below);
  for (const tell of watching) tell();
  return { gate, stoodBelow, above, inSight, cutOff, below };
}

it('a stage that has come up out of sight rests as long as a second tap would count for nothing', () => {
  const { gate, stoodBelow, above, inSight, cutOff, below } = rowsAfterATap(true);
  expect([above, cutOff, below].map((one) => one.rests())).toEqual([true, true, true]);
  expect([gate, stoodBelow, inSight].map((one) => one.rests())).toEqual([false, false, false]);
  vi.advanceTimersByTime(140);
  expect(below.rests()).toBe(true);
  vi.advanceTimersByTime(20);
  expect([above, cutOff, below].map((one) => one.rests())).toEqual([false, false, false]);
});

it('elsewhere what lies out of sight is free: a question scrolls to its next step by itself', () => {
  const { above, inSight, cutOff, below } = rowsAfterATap(false);
  expect([above, inSight, cutOff, below].map((one) => one.rests())).toEqual(Array(4).fill(false));
});
