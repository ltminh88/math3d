// One fed point through the tracing rules (see trace-letter-check.ts for
// the full spec), plus the mutable state one checker carries between
// points. Split out of the checker closure unchanged: the closure's
// variables are the fields below.
import type { TraceGlyph } from '../content/trace-glyphs-lower';
import {
  dist,
  TRACE_CHECK_T,
  TRACE_OFF_DIST,
  TRACE_OFF_DIST_TOTAL,
  TRACE_PRE_START_MAX,
  TRACE_START_R,
  type TraceProgress,
} from './trace-letter-rules';
import {
  distanceToTracePath,
  projectTraceArc,
  type TraceArc,
  type TracePoint,
} from './trace-stroke-geometry';

export interface TraceCheckState {
  readonly glyph: TraceGlyph;
  readonly checkpoints: TracePoint[][];
  readonly arcs: TraceArc[];
  strokeIndex: number;
  started: boolean;
  next: number;
  skipped: number;
  /**
   * Distance travelled off the stroke path in the current continuous
   * off-path excursion (R278). Resets on any on-path point.
   */
  offDist: number;
  /**
   * Distance travelled since the last stroke finished (or the checker was
   * created) while no stroke is in progress (R278). A stroke may only
   * start while this is below TRACE_PRE_START_MAX.
   */
  preStartTravel: number;
  // The previous fed point, for the interpolation in addPoint.
  lastPoint: TracePoint | null;
}

export const traceProgress = (
  state: TraceCheckState,
  strokeDone: boolean,
  hint: TraceProgress['hint'],
): TraceProgress => ({
  strokeDone,
  allDone: state.strokeIndex >= state.glyph.strokes.length,
  hint,
  strokeIndex: state.strokeIndex,
});

/**
 * One fed point through the rules (start, resume, arc guard, window).
 * `prevPoint` is the point fed just before this one (the previous
 * sub-step when the segment was interpolated) — the off-path distance
 * is measured along the travel between the two.
 */
export function feedTracePoint(
  state: TraceCheckState,
  point: TracePoint,
  prevPoint: TracePoint | null,
): TraceProgress {
  if (state.strokeIndex >= state.glyph.strokes.length) return traceProgress(state, false, null);
  const stroke = state.glyph.strokes[state.strokeIndex] as TraceGlyph['strokes'][number];
  const cps = state.checkpoints[state.strokeIndex] as TracePoint[];
  const arc = state.arcs[state.strokeIndex] as TraceArc;
  const start = { x: stroke.start[0], y: stroke.start[1] };
  if (!state.started) {
    // R278 anti-fill: the travel before a start counts too — but only
    // the OFF-path part. A scribble wanders the whole frame off the path
    // before it ever reaches a dot, while a real trace puts the pointer
    // down on the dot (or hops straight to it from the previous stroke,
    // landing on the path). Past the budget the dot will not start the
    // stroke. The count resets when a stroke starts or finishes, or the
    // pad cancels — but NOT on a mid-stroke reset, so a scribble that
    // just lost its stroke cannot immediately restart it.
    if (prevPoint && distanceToTracePath(arc, point) > TRACE_OFF_DIST) {
      state.preStartTravel += dist(prevPoint, point);
    }
    if (dist(point, start) > TRACE_START_R) {
      return traceProgress(state, false, 'start');
    }
    if (state.preStartTravel > TRACE_PRE_START_MAX) {
      return traceProgress(state, false, 'start');
    }
    state.started = true;
    // NOTE (R278): preStartTravel is NOT reset here — it keeps counting
    // across a mid-stroke reset, so a scribble that just lost its stroke
    // cannot immediately restart it. It resets when a stroke finishes,
    // the pad cancels, or a new drag begins (beginDrag).
  }
  // Re-touching the start dot mid-stroke (lifted and put down again) is
  // a harmless resume, not a wrong direction — ignore it, keep progress.
  // But only when the point is not also the next checkpoint: the closing
  // point of a looped stroke like 'a' sits on the start dot and must
  // still advance the stroke.
  if (
    dist(point, start) <= TRACE_START_R &&
    dist(point, cps[state.next] as TracePoint) > TRACE_CHECK_T
  ) {
    return traceProgress(state, false, null);
  }
  // R278 anti-fill: a point far from the stroke path is off it, and the
  // travel since the previous point adds to the current off-path
  // excursion. A real trace (even shaky, within T) stays close, so its
  // excursions stay at zero; a scribble that fills the frame racks up
  // ~80 units in a single row, dense or sparse — the count no longer
  // depends on how many samples a fast drag produces. Once the excursion
  // reaches TRACE_OFF_DIST_TOTAL the stroke ends — the child restarts it
  // at its dot — and counts as a miss (the pad's 'direction' handling).
  // The excursion resets on any on-path point, so a careful trace around
  // a corner, or a short wobble off the path, is never punished.
  if (distanceToTracePath(arc, point) > TRACE_OFF_DIST) {
    if (prevPoint) state.offDist += dist(prevPoint, point);
    if (state.offDist >= TRACE_OFF_DIST_TOTAL) {
      state.started = false;
      state.next = 0;
      state.skipped = 0;
      state.offDist = 0;
      return traceProgress(state, false, 'direction');
    }
    return traceProgress(state, false, null);
  }
  state.offDist = 0;
  // How far along the stroke the pointer has travelled, with a near-tie
  // broken toward the next checkpoint (the closing point of a looped
  // stroke shares its coordinates with the start dot). Going back more
  // than T behind the last passed checkpoint only hints 'direction' and
  // keeps the progress (R279 — it must NOT reset the stroke). The
  // projection is a nearest-point read, so it can legitimately jump
  // backwards: a shaky hand jitters the point across the path, and where
  // the path nearly touches itself the projection flips to the other
  // side — the 'B' waist (48,46), where the second stroke's curve
  // doubles back, reset a perfect trace under the R278 rule and the
  // letter could never complete. A hint costs the child nothing if the
  // next points keep going forward; the anti-fill work is done by the
  // off-path-distance rule and the pre-start budget instead, which a
  // scribble cannot dodge. Returning to the next checkpoint after a
  // rejected jump is a recovery, not a reversal, so this is judged
  // against the checker's own progress, not the furthest point ever
  // reached.
  const sNext = (arc.total * state.next) / (cps.length - 1);
  const sPrev = state.next > 0 ? (arc.total * (state.next - 1)) / (cps.length - 1) : 0;
  const s = projectTraceArc(arc, point, sNext);
  if (state.next > 0 && s < sPrev - TRACE_CHECK_T) {
    return traceProgress(state, false, 'direction');
  }
  // Arc guard for a sharp corner (see the header): a point may only
  // advance past the next checkpoint once the child has travelled to
  // within T of it along the stroke. Euclidean distance alone lies
  // around the corner, so a point still on the first side waits here
  // instead of advancing early and reading the next points backwards.
  if (state.next > 0 && sNext - s > TRACE_CHECK_T) return traceProgress(state, false, null);
  // The legitimate window is the next checkpoint, or one skip — check it
  // first, so a point near the start that is also the next checkpoint
  // advances instead of being read as a resume.
  let forward = -1;
  for (let j = state.next; j <= Math.min(state.next + 1, cps.length - 1); j++) {
    if (dist(point, cps[j] as TracePoint) <= TRACE_CHECK_T) {
      forward = j;
      break;
    }
  }
  if (forward === state.next) {
    state.next++;
  } else if (forward === state.next + 1 && state.skipped === 0) {
    state.skipped++;
    state.next = forward + 1;
  } else if (forward === -1) {
    // A checkpoint further ahead means the child jumped over the path.
    for (let j = state.next + 2; j < cps.length; j++) {
      if (dist(point, cps[j] as TracePoint) <= TRACE_CHECK_T) {
        return traceProgress(state, false, 'direction');
      }
    }
    return traceProgress(state, false, null);
  } else {
    // A second skip attempt is ignored, not a wrong direction.
    return traceProgress(state, false, null);
  }
  if (state.next >= cps.length) {
    state.strokeIndex++;
    state.started = false;
    state.next = 0;
    state.skipped = 0;
    state.offDist = 0;
    state.preStartTravel = 0;
    return traceProgress(state, true, null);
  }
  return traceProgress(state, false, null);
}
