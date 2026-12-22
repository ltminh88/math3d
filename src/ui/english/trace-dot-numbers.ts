// Numbers on the trace pad's start dots. Two strokes can start at one point, and their
// numbers would print on top of each other: the later one waits for its turn.

/** Upcoming start dots whose number would sit on the current dot's
 * number: starts are pad percentages, so the 44 px dot diameter is
 * measured against the pad width on screen. Their numbers hide until
 * their turn (P starts both strokes at one point). */
export function dotNumbersToHide(
  starts: readonly (readonly [number, number])[],
  current: number,
  padWidthPx: number,
): Set<number> {
  const hidden = new Set<number>();
  const at = starts[current];
  if (!at) return hidden;
  starts.forEach((start, i) => {
    if (i <= current) return;
    const dx = ((start[0] - at[0]) / 100) * padWidthPx;
    const dy = ((start[1] - at[1]) / 100) * padWidthPx;
    if (Math.hypot(dx, dy) < 44) hidden.add(i);
  });
  return hidden;
}

/** Keeps the numbers right as strokes are finished and the pad changes size. Returns the call
 * that says which stroke is next. */
export function trackDotNumbers(
  pad: HTMLElement,
  dots: readonly HTMLElement[],
  starts: readonly (readonly [number, number])[],
): (current: number) => void {
  let current = 0;
  const refresh = (): void => {
    const hidden = dotNumbersToHide(starts, current, pad.clientWidth);
    dots.forEach((dot, i) => {
      dot.classList.toggle('trace-dot--number-hidden', hidden.has(i));
    });
  };
  refresh();
  if (typeof ResizeObserver === 'function') new ResizeObserver(refresh).observe(pad);
  return (next) => {
    current = next;
    refresh();
  };
}
