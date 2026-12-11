// Tolerances and shapes for the letter tracing checker (see
// trace-letter-check.ts for the full spec).
import type { TraceGlyph } from '../content/trace-glyphs-lower';
import type { TracePoint } from './trace-stroke-geometry';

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

export const dist = (a: TracePoint, b: TracePoint): number => Math.hypot(a.x - b.x, a.y - b.y);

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
