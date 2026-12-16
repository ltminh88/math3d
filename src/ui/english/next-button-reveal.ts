// Showing the Next button after an answer: on a small portrait phone the
// board can push it below the fold, and the child should not have to hunt
// for it by scrolling. Reveal it, and only when it is not already fully
// on screen scroll just enough to bring it into view. A child (or parent)
// who asked the system for reduced motion gets an instant jump instead of
// a smooth scroll. Layout, sizes and text are untouched.
export function revealNextButton(button: HTMLButtonElement, doc: Document): void {
  button.hidden = false;
  const view = doc.defaultView;
  if (!view) return;
  const rect = button.getBoundingClientRect();
  if (fullyVisible(rect, view, button)) return;
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  button.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
}

/** Fully inside the viewport and inside every scrolling ancestor's box. */
function fullyVisible(rect: DOMRect, view: Window, button: HTMLElement): boolean {
  if (rect.top < 0 || rect.left < 0) return false;
  if (rect.bottom > view.innerHeight || rect.right > view.innerWidth) return false;
  let ancestor = button.parentElement;
  while (ancestor) {
    if (ancestor.scrollHeight > ancestor.clientHeight + 1) {
      const box = ancestor.getBoundingClientRect();
      if (rect.top < box.top || rect.bottom > box.bottom) return false;
    }
    ancestor = ancestor.parentElement;
  }
  return true;
}
