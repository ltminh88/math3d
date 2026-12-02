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
import {
  distanceToTracePath,
  projectTraceArc,
  sampleTraceStroke,
  type TraceArc,
  type TracePoint,
  tracePathArc,
} from './trace-stroke-geometry';

/** A stroke must start within this distance of its start dot (viewBox units). */
export const TRACE_START_R = 12;
/** A point counts for a checkpoint within this distance (viewBox units). */
export const TRACE_CHECK_T = 10;
/**
 * R260 anti-fill: a point further than this from the stroke path is "off"
 * it. 12 sits just beyond the shaky-hand tolerance (T = 10), so a real
 * trace — even shaky — never counts as off, while a scribble filling the
 * frame spends most of its travel far beyond it.
 */
export const TRACE_OFF_DIST = 12;
/**
 * R278 anti-fill: this much off-path travel (viewBox units, counted
 * cumulatively along one continuous off-path excursion) ends the stroke.
 * 25 is far below a scribble's off-runs — one zigzag row crosses ~80
 * units of empty frame — and far above anything a careful trace produces
 * (its points hug the path, so an excursion never starts). A short wobble
 * off the path adds a few units and resets as soon as the pointer is back
 * on the path, so a real trace is never punished.
 */
export const TRACE_OFF_DIST_TOTAL = 25;
/**
 * R278 anti-fill: a stroke may only start after this much travel since
 * the last stroke finished (or the checker was created). A real trace
 * puts the pointer down on the dot — the pad only starts a drag there —
 * so the travel before a start is the hop from the previous stroke's end
 * to the next dot, at most the pad's diagonal (~141). A zigzag scribble
 * wanders hundreds of units across the frame before it ever reaches a
 * dot, so it never starts a stroke at all. 200 sits between the two.
 */
export const TRACE_PRE_START_MAX = 200;
/**
 * R246 (2): a segment no longer than this is a fast drag — subdivide it so
 * no sub-step jumps a checkpoint. Wider gaps are jumps, not drags, and keep
 * the skip/direction rules (the two-skipped-checkpoints test): a jump over
 * two checkpoints still hints 'direction'. 8 covers the reviewer's failing
 * cases (4 and 6 units/event) with margin under the tolerance T = 10.
 */
export const TRACE_INTERP_MAX_GAP = 8;

const dist = (a: TracePoint, b: TracePoint): number => Math.hypot(a.x - b.x, a.y - b.y);

export interface TraceProgress {
  /** True only on the call that completes a stroke. */
  readonly strokeDone: boolean;
  /** True once every stroke is complete. */
  readonly allDone: boolean;
  readonly hint: 'start' | 'direction' | null;
  /** The stroke the next point belongs to. */
  readonly strokeIndex: number;
}

export interface TraceChecker {
  readonly glyph: TraceGlyph;
  addPoint(point: TracePoint): TraceProgress;
  /**
   * A new drag began (pointerdown): the travel before the next start
   * counts fresh from here, and the previous drag's last point is no
   * longer the previous point — a lift-and-put-down is a jump, not a
   * slide. Without this a child who retries a stroke after a reset would
   * inherit the scribble budget of the attempt before it.
   */
  beginDrag(): void;
  /** `pointercancel` resets the current stroke only — done strokes stay done. */
  resetStroke(): void;
}

export function createTraceChecker(glyph: TraceGlyph): TraceChecker {
  const checkpoints = glyph.strokes.map((s) => sampleTraceStroke(s.d));
  const arcs = glyph.strokes.map((s) => tracePathArc(s.d));
  let strokeIndex = 0;
  let started = false;
  let next = 0;
  let skipped = 0;
  /**
   * Distance travelled off the stroke path in the current continuous
   * off-path excursion (R278). Resets on any on-path point.
   */
  let offDist = 0;
  /**
   * Distance travelled since the last stroke finished (or the checker was
   * created) while no stroke is in progress (R278). A stroke may only
   * start while this is below TRACE_PRE_START_MAX.
   */
  let preStartTravel = 0;
  // The previous fed point, for the interpolation in addPoint below.
  let lastPoint: TracePoint | null = null;

  const progress = (strokeDone: boolean, hint: TraceProgress['hint']): TraceProgress => ({
    strokeDone,
    allDone: strokeIndex >= glyph.strokes.length,
    hint,
    strokeIndex,
  });

  /**
   * One fed point through the rules (start, resume, arc guard, window).
   * `prevPoint` is the point fed just before this one (the previous
   * sub-step when the segment was interpolated) — the off-path distance
   * is measured along the travel between the two.
   */
  const feed = (point: TracePoint, prevPoint: TracePoint | null): TraceProgress => {
    if (strokeIndex >= glyph.strokes.length) return progress(false, null);
    const stroke = glyph.strokes[strokeIndex] as TraceGlyph['strokes'][number];
    const cps = checkpoints[strokeIndex] as TracePoint[];
    const arc = arcs[strokeIndex] as TraceArc;
    const start = { x: stroke.start[0], y: stroke.start[1] };
    if (!started) {
      // R278 anti-fill: the travel before a start counts too — but only
      // the OFF-path part. A scribble wanders the whole frame off the path
      // before it ever reaches a dot, while a real trace puts the pointer
      // down on the dot (or hops straight to it from the previous stroke,
      // landing on the path). Past the budget the dot will not start the
      // stroke. The count resets when a stroke starts or finishes, or the
      // pad cancels — but NOT on a mid-stroke reset, so a scribble that
      // just lost its stroke cannot immediately restart it.
      if (prevPoint && distanceToTracePath(arc, point) > TRACE_OFF_DIST) {
        preStartTravel += dist(prevPoint, point);
      }
      if (dist(point, start) > TRACE_START_R) {
        return progress(false, 'start');
      }
      if (preStartTravel > TRACE_PRE_START_MAX) {
        return progress(false, 'start');
      }
      started = true;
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
      dist(point, cps[next] as TracePoint) > TRACE_CHECK_T
    ) {
      return progress(false, null);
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
      if (prevPoint) offDist += dist(prevPoint, point);
      if (offDist >= TRACE_OFF_DIST_TOTAL) {
        started = false;
        next = 0;
        skipped = 0;
        offDist = 0;
        return progress(false, 'direction');
      }
      return progress(false, null);
    }
    offDist = 0;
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
    const sNext = (arc.total * next) / (cps.length - 1);
    const sPrev = next > 0 ? (arc.total * (next - 1)) / (cps.length - 1) : 0;
    const s = projectTraceArc(arc, point, sNext);
    if (next > 0 && s < sPrev - TRACE_CHECK_T) {
      return progress(false, 'direction');
    }
    // Arc guard for a sharp corner (see the header): a point may only
    // advance past the next checkpoint once the child has travelled to
    // within T of it along the stroke. Euclidean distance alone lies
    // around the corner, so a point still on the first side waits here
    // instead of advancing early and reading the next points backwards.
    if (next > 0 && sNext - s > TRACE_CHECK_T) return progress(false, null);
    // The legitimate window is the next checkpoint, or one skip — check it
    // first, so a point near the start that is also the next checkpoint
    // advances instead of being read as a resume.
    let forward = -1;
    for (let j = next; j <= Math.min(next + 1, cps.length - 1); j++) {
      if (dist(point, cps[j] as TracePoint) <= TRACE_CHECK_T) {
        forward = j;
        break;
      }
    }
    if (forward === next) {
      next++;
    } else if (forward === next + 1 && skipped === 0) {
      skipped++;
      next = forward + 1;
    } else if (forward === -1) {
      // A checkpoint further ahead means the child jumped over the path.
      for (let j = next + 2; j < cps.length; j++) {
        if (dist(point, cps[j] as TracePoint) <= TRACE_CHECK_T) {
          return progress(false, 'direction');
        }
      }
      return progress(false, null);
    } else {
      // A second skip attempt is ignored, not a wrong direction.
      return progress(false, null);
    }
    if (next >= cps.length) {
      strokeIndex++;
      started = false;
      next = 0;
      skipped = 0;
      offDist = 0;
      preStartTravel = 0;
      return progress(true, null);
    }
    return progress(false, null);
  };

  return {
    glyph,
    beginDrag(): void {
      preStartTravel = 0;
      lastPoint = null;
    },
    addPoint(point: TracePoint): TraceProgress {
      const prev = lastPoint;
      lastPoint = point;
      // R246 (2): a fast drag's samples sit 4–6 units apart and would jump
      // checkpoints — subdivide the segment so no sub-step exceeds one
      // checkpoint spacing. Only while a stroke is in progress: the first
      // point of a stroke goes through the start check undivided, and a
      // segment longer than TRACE_INTERP_MAX_GAP is a jump (the
      // skip/direction rules judge it, not the interpolator).
      if (started && prev && strokeIndex < glyph.strokes.length) {
        const cps = checkpoints[strokeIndex] as TracePoint[];
        const arc = arcs[strokeIndex] as TraceArc;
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
          let last: TraceProgress = progress(false, null);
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
            last = feed(sub, subPrev);
            // The stroke completed mid-segment: the rest of the segment
            // belongs to no stroke yet (R246 (1)) — drop it, don't feed it
            // to the next stroke's checker.
            if (last.strokeDone) {
              lastPoint = null;
              return last;
            }
          }
          return last;
        }
      }
      const result = feed(point, prev);
      if (result.strokeDone) lastPoint = null;
      return result;
    },
    resetStroke(): void {
      started = false;
      next = 0;
      skipped = 0;
      offDist = 0;
      preStartTravel = 0;
      lastPoint = null;
    },
  };
}
