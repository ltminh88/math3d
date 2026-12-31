// The shared dialog stands in the middle of the window, so whatever opened in it (the remark after
// a wrong tap, a hint) lifted the answers by half its own height, just as the next tap came down:
// 14-127 px in a practice question, 45-112 px in one of the tables, whose hint opens at once.
// From the first touch on, the box of a question keeps its top edge and grows downwards; it rises
// only by what the window has no room for below. Until then it may still take its final size.

/** What a wrong answer opens below the buttons, margins and all, in px: a remark of two lines, and
 * with a question of the tables the stones to count as well, in more rows on a narrow screen. */
const opensBelow = (asks: string): number =>
  asks === 'daily-steps' ? 60 : innerWidth < 600 ? 225 : 190;

let letGo: (() => void) | null = null;

/** Puts the box back in the middle: another dialog takes its place, or it closes. */
export function letQuestionBoxGo(): void {
  letGo?.();
  letGo = null;
}

/** Keeps the answers of `bodyHtml` where they are. A dialog that asks nothing stays centred. */
export function holdQuestionBox(box: HTMLElement, bodyHtml: string): void {
  letQuestionBoxGo();
  const asks = /class="(daily-steps|answers)"/.exec(bodyHtml)?.[1];
  if (!asks || typeof ResizeObserver === 'undefined') return;
  /** The top edge since the first touch, in px of the window. */
  let held: number | null = null;
  let steps = 0;
  const place = (touched: boolean): void => {
    const { height, maxHeight } = getComputedStyle(box);
    const middle = (innerHeight - Number.parseFloat(height)) / 2;
    // The margin its tallest frame keeps above and below, and the lowest place that leaves it.
    const margin = (innerHeight - (Number.parseFloat(maxHeight) || innerHeight)) / 2;
    const lowest = 2 * middle - margin;
    const shown = box.querySelectorAll('.kit-step').length;
    // A new question, or the next step of this one, finds its place: with room below for what a
    // wrong answer opens, as far as the window has any.
    const spare = held === null || shown > steps ? opensBelow(asks) : 0;
    steps = shown;
    const top = Math.max(margin, Math.min(held ?? middle, lowest - spare));
    // Risen for want of room, it stays there: nothing comes down under the finger either. In
    // sixty-fourths of a pixel, the steps of the layout: the sum below then comes out even.
    if (touched) held = Math.round(top * 64) / 64;
    // The layout puts the box in the middle, at `50dvh - 50%`, `100%` being its own height. Left
    // to the browser to work out, it has grown and stands in its place in one and the same frame.
    const wanted = held === null ? '0px' : `${held}px - 50dvh + 50%`;
    const below = held === null ? margin + spare : margin;
    box.style.translate = `0 max(${margin}px - 50dvh + 50%, min(${wanted}, 50dvh - 50% - ${below}px))`;
  };
  const grown = new ResizeObserver(() => place(held !== null));
  const over = new AbortController();
  const { signal } = over;
  const touch = (): void => {
    if (held === null) place(true);
  };
  for (const type of ['pointerdown', 'click', 'keydown'])
    box.addEventListener(type, touch, { capture: true, signal });
  // The device was turned: the question finds its place in the new window.
  const turned = (): void => {
    held = null;
    place(false);
  };
  addEventListener('resize', turned, { signal });
  grown.observe(box);
  letGo = () => {
    over.abort();
    grown.disconnect();
    box.style.translate = '';
  };
}
