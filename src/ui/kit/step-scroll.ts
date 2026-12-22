// When a step is answered the next one appears below it. On a short
// landscape phone the steps area scrolls inside the dialog, so the new
// step and its done button can land under the area's lower edge with
// nothing moving them into sight. Scroll only that inner area, only when
// the step is actually hidden, and never the page or the dialog itself.

export interface StepScrollView {
  /** Top and bottom of the scrolling area, in viewport pixels. */
  hostTop: number;
  hostBottom: number;
  /** Top and bottom of the current step row, in viewport pixels. */
  rowTop: number;
  rowBottom: number;
  scrollTop: number;
  maxScrollTop: number;
}

/**
 * The scrollTop that shows the whole step with the smallest move, or null
 * when the step already shows whole (frames that do not scroll keep their
 * layout untouched). A step taller than the area aligns its top, so its
 * prompt and input come first.
 */
export function stepScrollTop(view: StepScrollView): number | null {
  const { hostTop, hostBottom, rowTop, rowBottom, scrollTop, maxScrollTop } = view;
  if (rowTop >= hostTop - 1 && rowBottom <= hostBottom + 1) return null;
  let target: number;
  if (rowBottom - rowTop > hostBottom - hostTop) target = scrollTop + (rowTop - hostTop);
  else if (rowBottom > hostBottom) target = scrollTop + (rowBottom - hostBottom);
  else target = scrollTop - (hostTop - rowTop);
  target = Math.min(Math.max(target, 0), Math.max(maxScrollTop, 0));
  return Math.abs(target - scrollTop) < 1 ? null : target;
}

/** The nearest ancestor that scrolls on its own, stopping at the dialog. */
function scrollHostOf(row: HTMLElement): HTMLElement | null {
  for (let el = row.parentElement; el; el = el.parentElement) {
    if (el.id === 'dialog-content' || el.id === 'dialog') return null;
    if (el === el.ownerDocument.body) return null;
    const overflowY = getComputedStyle(el).overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1)
      return el;
  }
  return null;
}

/**
 * Scrolls the step's own scrolling area so the step shows whole. A step
 * that already shows, or one with no inner scrolling area (the card is
 * not attached yet, or the frame fits everything), does not move.
 */
export function revealStep(row: HTMLElement): void {
  const host = scrollHostOf(row);
  if (!host) return;
  const hostBox = host.getBoundingClientRect();
  const rowBox = row.getBoundingClientRect();
  const top = stepScrollTop({
    hostTop: hostBox.top,
    hostBottom: hostBox.bottom,
    rowTop: rowBox.top,
    rowBottom: rowBox.bottom,
    scrollTop: host.scrollTop,
    maxScrollTop: host.scrollHeight - host.clientHeight,
  });
  if (top === null) return;
  const reduced = row.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)');
  host.scrollTo({ top, behavior: reduced?.matches ? 'auto' : 'smooth' });
}
