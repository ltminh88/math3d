// Trace-letter pad input (split from trace-letter-pad.ts, R260): the
// pointer drags on the pad. The pad owns the tracing policy (feedPoint);
// this module only translates pointer events into pad points and tracks
// the drag itself (which pointer is down, whether it moved far enough to
// capture). The shared drag state lives in one object so both modules see
// the same values — feedPoint ends a drag when a stroke completes, and
// these handlers end it on pointerup/cancel.
import type { TraceChecker, TraceProgress } from '../../english/engine/trace-letter-check';
import type { TracePoint } from '../../english/engine/trace-stroke-geometry';
import type { TracePadView } from './trace-letter-pad-view';

/** Mutable drag state shared with the pad (one object, read both sides). */
export interface TracePadState {
  done: boolean;
  demoPlaying: boolean;
  misses: number;
  missCountedThisDrag: boolean;
  strokeIndex: number;
  activePointer: number | null;
  captured: boolean;
  downClient: { x: number; y: number } | null;
}

export interface TracePadInputDeps {
  view: TracePadView;
  checker: TraceChecker;
  state: TracePadState;
  feedPoint: (p: TracePoint, fromDrag?: boolean) => TraceProgress;
  signal: AbortSignal;
}

export function attachTracePadInput(deps: TracePadInputDeps): void {
  const { view, checker, state: S, feedPoint, signal } = deps;
  const opts = { signal };

  const toViewBox = (e: PointerEvent): TracePoint => {
    const rect = view.svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100,
      y: ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100,
    };
  };

  view.pad.addEventListener(
    'pointerdown',
    (e) => {
      if (S.done || S.demoPlaying || S.activePointer !== null) return;
      // A pointerdown on the current stroke's dot starts a drag there (the
      // dot sits on the start point); any other button is not a drag start.
      const btn = (e.target as Element | null)?.closest('button');
      if (btn && btn !== view.dots[S.strokeIndex]) return;
      e.preventDefault();
      // A new press is a new attempt: the per-drag miss flag resets here,
      // so a wrong start dot still counts once (R246 (2)). The checker
      // also starts a fresh drag: the travel before the next start counts
      // from this press, so a retry after a reset does not inherit the
      // previous attempt's wandering (R278 anti-fill).
      S.missCountedThisDrag = false;
      checker.beginDrag();
      const result = feedPoint(toViewBox(e), true);
      // A drag starts only when the point was accepted (start dot, resume,
      // or a point on the path) — a miss leaves the pad waiting for the dot.
      // Pointer capture is deferred until the pointer has moved (8 px, the
      // drag threshold pair-link-lines uses): capturing at pointerdown would
      // retarget the pointerup to the svg, so a tap on the dot would never
      // reach the button's click and the tap alternative would break.
      // A press that completes a stroke does not start a drag either (R246
      // (1)): the next stroke needs a fresh press at its own dot.
      if (!S.done && result.hint === null && !result.strokeDone) {
        S.activePointer = e.pointerId;
        S.downClient = { x: e.clientX, y: e.clientY };
        S.captured = false;
      }
    },
    opts,
  );
  view.pad.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId !== S.activePointer || S.done || S.demoPlaying) return;
      e.preventDefault();
      feedPoint(toViewBox(e), true);
      if (!S.captured && S.downClient) {
        const moved = Math.hypot(e.clientX - S.downClient.x, e.clientY - S.downClient.y);
        if (moved > 8) {
          S.captured = true;
          try {
            view.svg.setPointerCapture(e.pointerId);
          } catch {
            // Pointer already released — the drag ends on pointerup anyway.
          }
        }
      }
    },
    opts,
  );
  view.pad.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerId === S.activePointer) {
        S.activePointer = null;
        S.captured = false;
        S.downClient = null;
      }
    },
    opts,
  );
  view.pad.addEventListener(
    'pointercancel',
    (e) => {
      if (e.pointerId !== S.activePointer) return;
      S.activePointer = null;
      S.captured = false;
      S.downClient = null;
      checker.resetStroke();
      view.clearInk(S.strokeIndex);
      S.misses = 0;
    },
    opts,
  );
}
