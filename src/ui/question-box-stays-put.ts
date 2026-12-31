// The shared dialog stands in the middle of the window, so whatever opened in it (the remark after
// a wrong tap, a hint) lifted the answers by half its own height, just as the next tap came down:
// 6-46 px in a practice question, 45-112 px in one of the tables, whose hint opens at once.
// From the first touch on, the box stands where the question put it before anything had opened,
// and grows downwards; it rises only by what the window has no room for below. Its place follows
// from the window and from what it asks now, not from what happened before: after a turn of the
// device and back, the question is where it was.

/** What a wrong answer opens below the buttons, margins and all, in px: a remark of two lines, and
 * with a question of the tables the stones to count as well, in more rows on a narrow screen. */
const opensBelow = (asks: string): number =>
  asks === 'daily-steps' ? 60 : innerWidth < 600 ? 225 : 190;

/** The height of the box as it asks, without the remark and the hints that have opened in it. */
function heightAsking(box: HTMLElement): number {
  const opened = box.querySelectorAll<HTMLElement>('.feedback, .daily-hint-area, #hint-area');
  const lists = [...box.querySelectorAll<HTMLElement>('#dialog-content, .daily-steps')];
  const scrolled = lists.map((list) => list.scrollTop);
  for (const part of opened) part.style.display = 'none';
  const height = Number.parseFloat(getComputedStyle(box).height);
  for (const part of opened) part.style.display = '';
  // With less in it a list may have had less to scroll.
  for (const [i, list] of lists.entries())
    if (list.scrollTop !== scrolled[i]) list.scrollTop = scrolled[i] ?? 0;
  return height;
}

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
  if (!asks || typeof MutationObserver === 'undefined') return;
  let touched = false;
  /** The step the child is at. A question without steps has its answers on show to the end. */
  const step = (): string =>
    ['.kit-step', '.kit-step--done'].map((rows) => box.querySelectorAll(rows).length).join();
  let placed = '';
  const place = (): void => {
    placed = step();
    const tallest = Number.parseFloat(getComputedStyle(box).maxHeight) || innerHeight;
    // The margin its tallest frame keeps above and below.
    const margin = (innerHeight - tallest) / 2;
    const below = margin + opensBelow(asks);
    // The layout puts the box in the middle, at `50dvh - 50%`, `100%` being its own height. Left
    // to the browser to work out, it has grown and stands in its place in one and the same frame.
    const room = `max(0px, 50dvh - 50% - ${margin}px)`;
    // Until the first touch it may still take its final size: a picture can come late.
    let wanted = `min(0px, 50dvh - 50% - ${below}px)`;
    if (touched) {
      const height = heightAsking(box);
      const top = Math.min((innerHeight - height) / 2, innerHeight - height - below);
      // In sixty-fourths of a pixel, the steps of the layout: the sum then comes out even.
      wanted = `${Math.round(top * 64) / 64}px - 50dvh + 50%`;
    }
    box.style.translate = `0 max(-1 * ${room}, min(${wanted}, ${room}))`;
  };
  const touch = (): void => {
    if (touched) return;
    touched = true;
    place();
  };
  // Each step is a question of its own, and takes the place it would have had from the start. So
  // does the last one when it is done: its answers are gone.
  const stepOn = (): void => {
    if (step() !== placed) place();
  };
  const over = new AbortController();
  const { signal } = over;
  for (const type of ['pointerdown', 'click', 'keydown'])
    box.addEventListener(type, touch, { capture: true, signal });
  // Mostly the tap itself brings the next step; a board that takes its time is seen to later.
  box.addEventListener('click', stepOn, { signal });
  const changed = new MutationObserver(stepOn);
  changed.observe(box, { attributeFilter: ['class'], childList: true, subtree: true });
  addEventListener('resize', place, { signal });
  place();
  letGo = () => {
    over.abort();
    changed.disconnect();
    box.style.translate = '';
  };
}
