// When a step is answered the next one appears below it. On a short
// landscape phone the steps area scrolls inside the dialog, so the new
// step and its done button can land under the area's lower edge with
// nothing moving them into sight. Scroll only that inner area, only when
// the step is actually hidden, and never the page or the dialog itself.
// The area also shrinks after the step is revealed, when the wrong-answer
// feedback or the hint opens below it, so its size is watched and the
// current step is revealed again then (and on rotation, which resizes it
// too). A child scrolling up to reread old steps is never pulled back:
// only a size change reveals, never a scroll.
//
// A step taller than the area cannot show whole, so which end aligns
// depends on how much taller it is. A little taller (the done key would
// clip by a few px): align the bottom, prompt top hanging a few px
// above. Much taller (setting a clock, matching pairs): bottom-aligning
// scrolls the prompt clean out of sight, so a fresh step aligns its top
// instead, and a later reveal (resize, wrong answer) leaves the step
// alone while its prompt shows or it covers the area — the child may be
// reading the prompt when the address bar collapses and fires resize.
// Either way revealing twice in a row must not move anything the second
// time: bottom-align then top-align would bounce the done key in and
// out of sight on every wrong answer.

export interface StepScrollView {
  /** Top and bottom of the scrolling area, in viewport pixels. */
  hostTop: number;
  hostBottom: number;
  /** Top and bottom of the current step row, in viewport pixels. */
  rowTop: number;
  rowBottom: number;
  /** Bottom of the step's prompt line, in viewport pixels. */
  promptBottom: number;
  scrollTop: number;
  maxScrollTop: number;
}

/** How much taller than the area a step may be and still align its bottom. */
const BOTTOM_ALIGN_OVERFLOW_PX = 12;

/**
 * The scrollTop that brings the step into sight with the smallest move,
 * or null when it already shows (frames that do not scroll keep their
 * layout untouched). `fresh` marks a step that has just appeared; a
 * later reveal of a much taller step never scrolls its prompt away.
 */
export function stepScrollTop(view: StepScrollView, fresh = false): number | null {
  const { hostTop, hostBottom, rowTop, rowBottom, promptBottom, scrollTop, maxScrollTop } = view;
  if (rowTop >= hostTop - 1 && rowBottom <= hostBottom + 1) return null;
  const overflow = rowBottom - rowTop - (hostBottom - hostTop);
  let target: number;
  if (overflow > BOTTOM_ALIGN_OVERFLOW_PX) {
    if (!fresh) {
      const promptShows = rowTop >= hostTop - 1 && promptBottom <= hostBottom + 1;
      const coversArea = rowTop <= hostTop + 1 && rowBottom >= hostBottom - 1;
      if (promptShows || coversArea) return null;
    }
    target = scrollTop + (rowTop - hostTop);
  } else if (overflow > 0) {
    // Bottom already flush with the area's edge: stay, or the next call
    // would align the top and bounce the done key out of sight.
    if (Math.abs(rowBottom - hostBottom) <= 1) return null;
    target = scrollTop + (rowBottom - hostBottom);
  } else if (rowBottom > hostBottom) {
    target = scrollTop + (rowBottom - hostBottom);
  } else {
    target = scrollTop - (hostTop - rowTop);
  }
  target = Math.min(Math.max(target, 0), Math.max(maxScrollTop, 0));
  return Math.abs(target - scrollTop) < 1 ? null : target;
}

/** The nearest ancestor that scrolls on its own, stopping at the dialog. */
function scrollHostOf(row: HTMLElement): HTMLElement | null {
  for (let el = row.parentElement; el; el = el.parentElement) {
    if (el.id === 'dialog-content' || el.id === 'dialog') return null;
    if (el === el.ownerDocument.body) return null;
    const overflowY = getComputedStyle(el).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') return el;
  }
  return null;
}

interface HostWatch {
  row: HTMLElement;
  width: number;
  height: number;
  observer: ResizeObserver;
}

const watches = new WeakMap<HTMLElement, HostWatch>();
const hostOfRow = new WeakMap<HTMLElement, HTMLElement>();

/** Reveals the current step again whenever the scrolling area resizes. */
function watchHost(host: HTMLElement, row: HTMLElement): void {
  hostOfRow.set(row, host);
  const existing = watches.get(host);
  if (existing) {
    existing.row = row;
    return;
  }
  if (typeof ResizeObserver === 'undefined') return;
  const box = host.getBoundingClientRect();
  const watch: HostWatch = {
    row,
    width: box.width,
    height: box.height,
    observer: new ResizeObserver((entries) => {
      const size = entries[0]?.borderBoxSize[0];
      if (!size) return;
      if (
        Math.abs(size.inlineSize - watch.width) < 1 &&
        Math.abs(size.blockSize - watch.height) < 1
      )
        return;
      watch.width = size.inlineSize;
      watch.height = size.blockSize;
      if (!watch.row.isConnected) {
        watch.observer.disconnect();
        watches.delete(host);
        return;
      }
      revealStep(watch.row, true);
    }),
  };
  watches.set(host, watch);
  watch.observer.observe(host);
}

/** Stops watching the step's scrolling area; the card calls this on destroy. */
export function forgetStep(row: HTMLElement): void {
  const host = hostOfRow.get(row);
  if (!host) return;
  // A newer card may already watch the same area; its watch is not ours
  // to remove when this older card is destroyed after it.
  if (watches.get(host)?.row !== row) return;
  watches.get(host)?.observer.disconnect();
  watches.delete(host);
}

/**
 * Scrolls the step's own scrolling area so the step shows. A step that
 * already shows, or one with no inner scrolling area (the card is not
 * attached yet, or the frame fits everything), does not move. `fresh`
 * marks a step that has just appeared below the previous one.
 */
export function revealStep(row: HTMLElement, instant = false, fresh = false): void {
  const host = scrollHostOf(row);
  if (!host) return;
  watchHost(host, row);
  const hostBox = host.getBoundingClientRect();
  const rowBox = row.getBoundingClientRect();
  const prompt = row.querySelector('.kit-step__prompt');
  const top = stepScrollTop(
    {
      hostTop: hostBox.top,
      hostBottom: hostBox.bottom,
      rowTop: rowBox.top,
      rowBottom: rowBox.bottom,
      promptBottom: prompt ? prompt.getBoundingClientRect().bottom : rowBox.top,
      scrollTop: host.scrollTop,
      maxScrollTop: host.scrollHeight - host.clientHeight,
    },
    fresh,
  );
  if (top === null) return;
  const reduced = row.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)');
  // A resize reveal lands at once: a smooth scroll still in flight from
  // the step appearing would be retargeted short of the new edge.
  host.scrollTo({ top, behavior: instant || reduced?.matches ? 'auto' : 'smooth' });
}
