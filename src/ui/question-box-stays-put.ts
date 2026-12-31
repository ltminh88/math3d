// The shared dialog stands in the middle of the window, so whatever opened in it (the remark after
// a wrong tap, a hint) lifted the answers by half its own height, just as the next tap came down:
// 14-44 px in a practice question, 45-112 px in one of the tables, whose hint opens at once.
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
  let top = Number.POSITIVE_INFINITY;
  let steps = 0;
  let touched = false;
  const place = (): void => {
    // Where the layout puts the box, `translate` aside: always in the middle.
    const middle = box.offsetTop;
    const tallest = Number.parseFloat(getComputedStyle(box).maxHeight) || innerHeight;
    // As much room below the box as above it, up to the margin its tallest frame keeps.
    const room = Math.max(0, middle - (innerHeight - tallest) / 2);
    const shown = box.querySelectorAll('.kit-step').length;
    if (!touched) top = middle;
    // A new question, or the next step of this one, finds its place: with room below for what a
    // wrong answer opens, as far as the window has any.
    if (!touched || shown > steps)
      top = Math.max(middle - room, Math.min(top, middle + room - opensBelow(asks)));
    steps = shown;
    // Risen for want of room, it stays there: nothing comes down under the finger either.
    top = Math.min(top, middle + room);
    box.style.translate = `0 ${top - middle}px`;
  };
  const grown = new ResizeObserver(place);
  const over = new AbortController();
  const { signal } = over;
  const touch = (): void => {
    touched = true;
  };
  for (const type of ['pointerdown', 'click', 'keydown'])
    box.addEventListener(type, touch, { capture: true, signal });
  // The device was turned: the question finds its place in the new window.
  const turned = (): void => {
    touched = false;
    place();
  };
  addEventListener('resize', turned, { signal });
  grown.observe(box);
  letGo = () => {
    over.abort();
    grown.disconnect();
    box.style.translate = '';
  };
}
