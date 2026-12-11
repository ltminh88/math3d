// Letter tracing checker (expansion Phase 3A, pure): the pad feeds pointer
// points in viewBox coordinates and the checker walks the glyph's strokes
// through precomputed checkpoints — no DOM, so the rules are unit-testable.
// Forgiving by design: a stroke never "fails"; the pad hints, then demos.
//
// Rules (spec): a stroke starts within R of its start dot, passes its
// checkpoints in order within T, may skip 1 checkpoint; done when the last
// checkpoint is reached. A point far from the start dot hints 'start'; a
// point that jumps too far ahead, or back over a passed checkpoint, hints
// 'direction' and does not advance. R260 anti-fill: off-path travel ends
// the stroke (and hints 'direction') — a zigzag scribble that fills the
// frame can no longer complete a letter by luck, while a real trace (even
// shaky, within T) stays on the path. R278: the first version counted
// consecutive off-path POINTS, so a FAST zigzag (sparse samples, 8–12
// units/event) slipped through — each row crossed the path before 8 off
// points accumulated. The rule now counts the DISTANCE travelled off the
// path, which a sparse scribble racks up just as fast as a dense one.
//
// Two subtleties the Euclidean window alone gets wrong, both proven by the
// dense-drag regression test (a real drag feeds points BETWEEN checkpoints,
// not the checkpoints themselves):
// - Sharp corner: on a long stroke the checkpoints sit further than T
//   apart, and around the corner two consecutive checkpoints are
//   Euclidean-close (the 'A' apex: cps[4] and cps[5] are 4.8 apart) while
//   far apart along the stroke. A point still travelling the first side is
//   within T of the next checkpoint, so the window alone advances ahead of
//   the child and the child's next points then read as going backwards.
//   The arc guard below only lets a point advance once the child has
//   travelled to within T of the checkpoint ALONG the stroke.
// - Shaky hand: a point jittered off the path still projects near its
//   checkpoint along the arc, so the arc guard lets the shaky trace
//   complete while the corner case stays blocked.
import type { TraceGlyph } from '../content/trace-glyphs-lower';
import { feedTracePoint, type TraceCheckState, traceProgress } from './trace-letter-feed';
import {
  dist,
  TRACE_INTERP_MAX_GAP,
  type TraceChecker,
  type TraceProgress,
} from './trace-letter-rules';
import {
  sampleTraceStroke,
  type TraceArc,
  type TracePoint,
  tracePathArc,
} from './trace-stroke-geometry';

export {
  TRACE_CHECK_T,
  TRACE_INTERP_MAX_GAP,
  TRACE_OFF_DIST,
  TRACE_OFF_DIST_TOTAL,
  TRACE_PRE_START_MAX,
  TRACE_START_R,
  type TraceChecker,
  type TraceProgress,
} from './trace-letter-rules';

export function createTraceChecker(glyph: TraceGlyph): TraceChecker {
  const state: TraceCheckState = {
    glyph,
    checkpoints: glyph.strokes.map((s) => sampleTraceStroke(s.d)),
    arcs: glyph.strokes.map((s) => tracePathArc(s.d)),
    strokeIndex: 0,
    started: false,
    next: 0,
    skipped: 0,
    offDist: 0,
    preStartTravel: 0,
    lastPoint: null,
  };

  return {
    glyph,
    beginDrag(): void {
      state.preStartTravel = 0;
      state.lastPoint = null;
    },
    addPoint(point: TracePoint): TraceProgress {
      const prev = state.lastPoint;
      state.lastPoint = point;
      // R246 (2): a fast drag's samples sit 4–6 units apart and would jump
      // checkpoints — subdivide the segment so no sub-step exceeds one
      // checkpoint spacing. Only while a stroke is in progress: the first
      // point of a stroke goes through the start check undivided, and a
      // segment longer than TRACE_INTERP_MAX_GAP is a jump (the
      // skip/direction rules judge it, not the interpolator).
      if (state.started && prev && state.strokeIndex < glyph.strokes.length) {
        const cps = state.checkpoints[state.strokeIndex] as TracePoint[];
        const arc = state.arcs[state.strokeIndex] as TraceArc;
        // One checkpoint spacing per sub-step: every sub-point lands within
        // reach of the next checkpoint, but the T = 10 window never pulls a
        // checkpoint in a full spacing early (a half-spacing step did — the
        // perfect trace then completed a checkpoint before its last point).
        // No floor: a tiny stroke (the 'i'/'j' dot, spacing < 1) needs
        // sub-steps smaller than 1 to walk its checkpoints at all.
        const step = arc.total / (cps.length - 1);
        const len = dist(prev, point);
        if (len > 0 && len <= TRACE_INTERP_MAX_GAP) {
          // Ceil, minus an epsilon: a gap of exactly one spacing (the
          // perfect trace feeds exact checkpoints) must not round up to 2
          // sub-steps on floating-point noise and run a checkpoint early.
          const n = Math.min(16, Math.max(1, Math.ceil(len / step - 1e-9)));
          let last: TraceProgress = traceProgress(state, false, null);
          for (let i = 1; i <= n; i++) {
            const sub = {
              x: prev.x + ((point.x - prev.x) * i) / n,
              y: prev.y + ((point.y - prev.y) * i) / n,
            };
            const subPrev =
              i === 1
                ? prev
                : {
                    x: prev.x + ((point.x - prev.x) * (i - 1)) / n,
                    y: prev.y + ((point.y - prev.y) * (i - 1)) / n,
                  };
            last = feedTracePoint(state, sub, subPrev);
            // The stroke completed mid-segment: the rest of the segment
            // belongs to no stroke yet (R246 (1)) — drop it, don't feed it
            // to the next stroke's checker.
            if (last.strokeDone) {
              state.lastPoint = null;
              return last;
            }
          }
          return last;
        }
      }
      const result = feedTracePoint(state, point, prev);
      if (result.strokeDone) state.lastPoint = null;
      return result;
    },
    resetStroke(): void {
      state.started = false;
      state.next = 0;
      state.skipped = 0;
      state.offDist = 0;
      state.preStartTravel = 0;
      state.lastPoint = null;
    },
  };
}
