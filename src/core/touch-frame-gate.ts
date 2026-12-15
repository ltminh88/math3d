// While a finger is down — and for a short grace after it lifts — the page
// must keep producing frames even where drawing is otherwise skipped.
// Chrome only finishes a scroll/fling gesture while frames keep coming;
// if the page stops drawing, its tap-suppression filter can swallow the
// child's next tap after a drag (the page sees pointer/touch events but
// no click). Measured: skipping draws lost the tap in 7/24 drag-then-tap
// runs, drawing through the touch and grace lost 0/24.
export const TOUCH_FRAME_GRACE_MS = 500;

export interface TouchFrameGate {
  needsFrame(nowMs: number): boolean;
  dispose(): void;
}

export function createTouchFrameGate(
  win: Window | undefined = typeof window === 'undefined' ? undefined : window,
  now: () => number = () => performance.now(),
): TouchFrameGate {
  if (!win) return { needsFrame: () => false, dispose: () => {} };
  const down = new Set<number>();
  let lastLiftMs = Number.NEGATIVE_INFINITY;
  const isTouchLike = (event: PointerEvent): boolean =>
    event.pointerType === 'touch' || event.pointerType === 'pen';
  const onDown = (event: PointerEvent): void => {
    if (isTouchLike(event)) down.add(event.pointerId);
  };
  const onUp = (event: PointerEvent): void => {
    if (!isTouchLike(event)) return;
    down.delete(event.pointerId);
    if (down.size === 0) lastLiftMs = now();
  };
  const options = { capture: true, passive: true } as const;
  win.addEventListener('pointerdown', onDown, options);
  win.addEventListener('pointerup', onUp, options);
  win.addEventListener('pointercancel', onUp, options);
  return {
    needsFrame: (nowMs) => down.size > 0 || nowMs - lastLiftMs < TOUCH_FRAME_GRACE_MS,
    dispose: () => {
      win.removeEventListener('pointerdown', onDown, options);
      win.removeEventListener('pointerup', onUp, options);
      win.removeEventListener('pointercancel', onUp, options);
    },
  };
}
