// Letter tracing checker (expansion Phase 3A, pure): the pad feeds pointer
// points in viewBox coordinates and the checker walks the glyph's strokes
// through precomputed checkpoints — no DOM, so the rules are unit-testable.
// Forgiving by design: a stroke never "fails"; the pad hints, then demos.
//
// Rules (spec): a stroke starts within R of its start dot, passes its
// checkpoints in order within T, may skip 1 checkpoint; done when the last
// checkpoint is reached. A point far from the start dot hints 'start'; a
// point that jumps too far ahead, or back over a passed checkpoint, hints
// 'direction' and does not advance.
import type { TraceGlyph } from '../content/trace-glyphs-lower';

/** A stroke must start within this distance of its start dot (viewBox units). */
export const TRACE_START_R = 12;
/** A point counts for a checkpoint within this distance (viewBox units). */
export const TRACE_CHECK_T = 10;
/** Checkpoints sampled per stroke (spec: 8–12). */
export const TRACE_CHECKPOINTS_PER_STROKE = 10;

export interface TracePoint {
  readonly x: number;
  readonly y: number;
}

const dist = (a: TracePoint, b: TracePoint): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Flatten an M/L/C/Q path (absolute coordinates, as the glyphs are authored)
 * into a polyline. Curves are sampled into 16 segments each — smooth enough
 * that the checkpoint spacing stays even; straight runs keep their corners.
 */
export function flattenTracePath(d: string): TracePoint[] {
  const points: TracePoint[] = [];
  let cursor: TracePoint | null = null;
  let subpathStart: TracePoint | null = null;
  const push = (p: TracePoint): void => {
    const last = points[points.length - 1];
    if (!last || last.x !== p.x || last.y !== p.y) points.push(p);
  };
  const cubic = (p0: TracePoint, p1: TracePoint, p2: TracePoint, p3: TracePoint): void => {
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const u = 1 - t;
      push({
        x: u ** 3 * p0.x + 3 * u ** 2 * t * p1.x + 3 * u * t ** 2 * p2.x + t ** 3 * p3.x,
        y: u ** 3 * p0.y + 3 * u ** 2 * t * p1.y + 3 * u * t ** 2 * p2.y + t ** 3 * p3.y,
      });
    }
  };
  const quadratic = (p0: TracePoint, p1: TracePoint, p2: TracePoint): void => {
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const u = 1 - t;
      push({
        x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
      });
    }
  };
  for (const [, command, args] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const nums = (args ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    if (command === 'Z') {
      if (cursor && subpathStart) push(subpathStart);
      cursor = subpathStart;
      continue;
    }
    if (command === 'M') {
      for (let i = 0; i + 1 < nums.length; i += 2) {
        const p = { x: nums[i] as number, y: nums[i + 1] as number };
        if (i === 0) {
          cursor = p;
          subpathStart = p;
          push(p);
        } else {
          // Extra pairs after M are implicit linetos (SVG rule).
          push(p);
          cursor = p;
        }
      }
      continue;
    }
    if (!cursor) throw new Error(`flattenTracePath: ${command} before any M in "${d}"`);
    if (command === 'L') {
      for (let i = 0; i + 1 < nums.length; i += 2) {
        const p = { x: nums[i] as number, y: nums[i + 1] as number };
        push(p);
        cursor = p;
      }
    } else if (command === 'C') {
      for (let i = 0; i + 5 < nums.length; i += 6) {
        const p1 = { x: nums[i] as number, y: nums[i + 1] as number };
        const p2 = { x: nums[i + 2] as number, y: nums[i + 3] as number };
        const p3 = { x: nums[i + 4] as number, y: nums[i + 5] as number };
        cubic(cursor, p1, p2, p3);
        cursor = p3;
      }
    } else if (command === 'Q') {
      for (let i = 0; i + 3 < nums.length; i += 4) {
        const p1 = { x: nums[i] as number, y: nums[i + 1] as number };
        const p2 = { x: nums[i + 2] as number, y: nums[i + 3] as number };
        quadratic(cursor, p1, p2);
        cursor = p2;
      }
    }
  }
  return points;
}

/**
 * Evenly spaced checkpoints along a stroke path, start and end included —
 * precomputed once per glyph, so the widget never touches the DOM to trace.
 */
export function sampleTraceStroke(
  d: string,
  count: number = TRACE_CHECKPOINTS_PER_STROKE,
): TracePoint[] {
  const poly = flattenTracePath(d);
  if (poly.length === 0) throw new Error(`sampleTraceStroke: empty path "${d}"`);
  if (poly.length === 1) return Array.from({ length: count }, () => poly[0] as TracePoint);
  const lengths: number[] = [0];
  for (let i = 1; i < poly.length; i++) {
    lengths.push(
      (lengths[i - 1] as number) + dist(poly[i - 1] as TracePoint, poly[i] as TracePoint),
    );
  }
  const total = lengths[lengths.length - 1] as number;
  const at = (target: number): TracePoint => {
    let i = 1;
    while (i < lengths.length - 1 && (lengths[i] as number) < target) i++;
    const segLen = (lengths[i] as number) - (lengths[i - 1] as number);
    const f = segLen === 0 ? 0 : (target - (lengths[i - 1] as number)) / segLen;
    const a = poly[i - 1] as TracePoint;
    const b = poly[i] as TracePoint;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };
  const out: TracePoint[] = [];
  for (let i = 0; i < count; i++) out.push(at((total * i) / (count - 1)));
  return out;
}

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
  /** `pointercancel` resets the current stroke only — done strokes stay done. */
  resetStroke(): void;
}

export function createTraceChecker(glyph: TraceGlyph): TraceChecker {
  const checkpoints = glyph.strokes.map((s) => sampleTraceStroke(s.d));
  let strokeIndex = 0;
  let started = false;
  let next = 0;
  let skipped = 0;

  const progress = (strokeDone: boolean, hint: TraceProgress['hint']): TraceProgress => ({
    strokeDone,
    allDone: strokeIndex >= glyph.strokes.length,
    hint,
    strokeIndex,
  });

  return {
    glyph,
    addPoint(point: TracePoint): TraceProgress {
      if (strokeIndex >= glyph.strokes.length) return progress(false, null);
      const stroke = glyph.strokes[strokeIndex] as TraceGlyph['strokes'][number];
      const cps = checkpoints[strokeIndex] as TracePoint[];
      const start = { x: stroke.start[0], y: stroke.start[1] };
      if (!started) {
        if (dist(point, start) > TRACE_START_R) {
          return progress(false, 'start');
        }
        started = true;
      }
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
      } else if (forward === -1 && dist(point, start) <= TRACE_START_R) {
        // Re-touching the start dot mid-stroke (lifted and put down again) is
        // a harmless resume, not a wrong direction — ignore it, keep progress.
        return progress(false, null);
      } else {
        // A checkpoint further ahead means the child jumped over the path;
        // over a passed checkpoint means going backwards.
        for (let j = next + 2; j < cps.length; j++) {
          if (dist(point, cps[j] as TracePoint) <= TRACE_CHECK_T) {
            return progress(false, 'direction');
          }
        }
        for (let j = 0; j < next; j++) {
          if (dist(point, cps[j] as TracePoint) <= TRACE_CHECK_T) {
            return progress(false, 'direction');
          }
        }
        return progress(false, null);
      }
      if (next >= cps.length) {
        strokeIndex++;
        started = false;
        next = 0;
        skipped = 0;
        return progress(true, null);
      }
      return progress(false, null);
    },
    resetStroke(): void {
      started = false;
      next = 0;
      skipped = 0;
    },
  };
}
