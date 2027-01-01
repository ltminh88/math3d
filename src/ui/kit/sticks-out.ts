// How far a board reaches beyond where it belongs. A box that scrolls, or that lets what is in it
// stick out, can tell that itself. A card whose rows are fixed cannot: a board that gets too high
// there lies on what stands under it, on the hint button or on the remark, and nothing scrolls.

/** A pressed button is drawn this much lower, so the last one in a box sticks out for a moment. */
const PRESSED = 2;

/** How many px too low `box` is: it has to scroll, or what is in it sticks out over the next words. */
export function sticksOutOf(box: HTMLElement): number {
  const pressed = box.querySelector(':active') ? PRESSED : 0;
  const lack = box.scrollHeight - box.clientHeight - pressed;
  return lack > 1 ? lack : 0;
}

/** Tells at any time how many px of `board` lie on the nearest part under it; less than none is the
 * air between the two. */
export function liesOnTheNext(board: HTMLElement, view: Window): () => number {
  const dissolved = (box: Element) => view.getComputedStyle(box).display === 'contents';
  const floats = (part: Element) => /absolute|fixed/.test(view.getComputedStyle(part).position);
  /** What `box` lays out: a part whose own box is dissolved stands for the parts in it. */
  const partsOf = (box: Element): Element[] =>
    [...box.children].flatMap((part) => (dissolved(part) ? partsOf(part) : [part]));

  // From the board outwards, up to the first box that cuts off what is too much.
  const levels: { box: HTMLElement; others: Element[] }[] = [];
  let box: HTMLElement | null = null;
  for (let around: HTMLElement | null = board; around; around = around.parentElement) {
    if (dissolved(around)) continue;
    const inner = box;
    box = around;
    if (!inner) continue;
    const others = partsOf(around).filter((part) => !floats(part));
    levels.push({ box: inner, others });
    if (view.getComputedStyle(around).overflowY !== 'visible') break;
  }

  const overlap = (inner: HTMLElement, others: readonly Element[]): number[] => {
    const own = inner.getBoundingClientRect();
    return others
      .map((other) => other.getBoundingClientRect())
      .filter(({ height, top }) => height > 0 && top > own.top)
      .filter(({ left, right }) => left < own.right - 1 && right > own.left + 1)
      .map(({ top }) => own.bottom - top);
  };
  return () => Math.max(...levels.flatMap(({ box: inner, others }) => overlap(inner, others)));
}
