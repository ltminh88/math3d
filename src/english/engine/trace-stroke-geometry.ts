// Pure path geometry for letter tracing (expansion Phase 3A): flattening an
// SVG path, sampling evenly spaced checkpoints, and projecting a pointer
// point onto the stroke so the checker can tell how far along the stroke
// the child has travelled. No DOM, no checker state.
export interface TracePoint {
  readonly x: number;
  readonly y: number;
}

/** Checkpoints sampled per stroke (spec: 8–12). */
export const TRACE_CHECKPOINTS_PER_STROKE = 10;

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

export interface TraceArc {
  /** The flattened polyline. */
  readonly poly: TracePoint[];
  /** Cumulative arc length at each polyline point; cum[0] is 0. */
  readonly cum: number[];
  /** Total arc length of the stroke. */
  readonly total: number;
}

/** Flatten a stroke path and measure the arc length along it. */
export function tracePathArc(d: string): TraceArc {
  const poly = flattenTracePath(d);
  const cum: number[] = [0];
  for (let i = 1; i < poly.length; i++) {
    cum.push((cum[i - 1] as number) + dist(poly[i - 1] as TracePoint, poly[i] as TracePoint));
  }
  return { poly, cum, total: cum[cum.length - 1] ?? 0 };
}

/**
 * Evenly spaced checkpoints along a stroke path, start and end included —
 * precomputed once per glyph, so the widget never touches the DOM to trace.
 */
export function sampleTraceStroke(
  d: string,
  count: number = TRACE_CHECKPOINTS_PER_STROKE,
): TracePoint[] {
  const arc = tracePathArc(d);
  const { poly, cum, total } = arc;
  if (poly.length === 0) throw new Error(`sampleTraceStroke: empty path "${d}"`);
  if (poly.length === 1) return Array.from({ length: count }, () => poly[0] as TracePoint);
  const at = (target: number): TracePoint => {
    let i = 1;
    while (i < cum.length - 1 && (cum[i] as number) < target) i++;
    const segLen = (cum[i] as number) - (cum[i - 1] as number);
    const f = segLen === 0 ? 0 : (target - (cum[i - 1] as number)) / segLen;
    const a = poly[i - 1] as TracePoint;
    const b = poly[i] as TracePoint;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };
  const out: TracePoint[] = [];
  for (let i = 0; i < count; i++) out.push(at((total * i) / (count - 1)));
  return out;
}

/**
 * Distance from `p` to the nearest point on the stroke path — how far off
 * the path the pointer is. The checker uses it for the R260 anti-fill rule:
 * a scribble spends most of its points far from the thin path, while a real
 * trace (even a shaky one, within T) stays close to it.
 */
export function distanceToTracePath(arc: TraceArc, p: TracePoint): number {
  if (arc.poly.length === 0) return 0;
  if (arc.poly.length === 1) return dist(p, arc.poly[0] as TracePoint);
  let best = Infinity;
  for (let i = 0; i + 1 < arc.poly.length; i++) {
    const a = arc.poly[i] as TracePoint;
    const b = arc.poly[i + 1] as TracePoint;
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lenSq = abx * abx + aby * aby;
    let t = lenSq === 0 ? 0 : ((p.x - a.x) * abx + (p.y - a.y) * aby) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t));
    if (d < best) best = d;
  }
  return best;
}

/**
 * Arc length of the point on the stroke nearest to `p` — how far along the
 * stroke the pointer has travelled. Near a sharp corner or a loop closure
 * the nearest point can sit on either side (the closing point of an 'a'
 * shares its coordinates with the start dot), so when `expectedS` is given
 * a near-tie (within 0.2 units) breaks toward the projection nearest the
 * expected arc position instead of the first one found.
 */
export function projectTraceArc(arc: TraceArc, p: TracePoint, expectedS?: number): number {
  let bestD = Infinity;
  const cands: { s: number; d: number }[] = [];
  for (let i = 0; i + 1 < arc.poly.length; i++) {
    const a = arc.poly[i] as TracePoint;
    const b = arc.poly[i + 1] as TracePoint;
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lenSq = abx * abx + aby * aby;
    let t = lenSq === 0 ? 0 : ((p.x - a.x) * abx + (p.y - a.y) * aby) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const qx = a.x + abx * t;
    const qy = a.y + aby * t;
    const d = Math.hypot(p.x - qx, p.y - qy);
    if (d < bestD) bestD = d;
    cands.push({ s: (arc.cum[i] as number) + t * Math.sqrt(lenSq), d });
  }
  if (cands.length === 0) return 0;
  // Near-tie (within 0.2 units — R246 (2)): the 'B' pinch folds two lobes
  // so close that a 0.5-unit window still let the tie-break pull the
  // projection ~6 arc units ahead onto the next lobe (the s = 75.2
  // candidate sits 0.42 units from the sample), and the checker then
  // consumed its checkpoint early and read the next sample as going
  // backwards. 0.2 only breaks ties between candidates at (essentially)
  // the same location — the loop closure, where the closing point shares
  // the start dot's coordinates and both candidates sit at d ≈ 0.
  const near = cands.filter((c) => c.d <= bestD + 0.2);
  let best = near[0] as { s: number; d: number };
  if (expectedS !== undefined) {
    for (const c of near) {
      if (Math.abs(c.s - expectedS) < Math.abs(best.s - expectedS)) best = c;
    }
  }
  return best.s;
}
