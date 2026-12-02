// Trace checker tests (Phase 3A): the pure rules — perfect and shaky traces
// complete, a wrong start hints 'start', a jump over two checkpoints hints
// 'direction' without advancing, one skipped checkpoint is forgiven,
// multi-stroke letters need each stroke's own start dot. Anti-fill (R260,
// R278): off-path travel, going backwards, and wandering before the dot all
// end the stroke instead of completing the letter by luck.
import { describe, expect, it } from 'vitest';
import type { TraceGlyph } from '../content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../content/trace-glyphs-upper';
import { createTraceChecker, type TraceProgress } from './trace-letter-check';
import { sampleTraceStroke, type TracePoint, tracePathArc } from './trace-stroke-geometry';

const lineGlyph: TraceGlyph = {
  letter: '—',
  strokes: [{ d: 'M 20 50 L 80 50', start: [20, 50] }],
};

// A diagonal stroke: 10 checkpoints ~12.6 units apart (wider than T = 10), so
// a jump over two checkpoints really does skip them — on the short horizontal
// line the checkpoints sit 6.67 apart and a point at checkpoint 5 is still
// within T of checkpoint 4 (a one-skip, correctly forgiven).
const diagGlyph: TraceGlyph = {
  letter: '╲',
  strokes: [{ d: 'M 10 10 L 90 90', start: [10, 10] }],
};

const traceAll = (glyph: TraceGlyph, jitter: (p: TracePoint) => TracePoint = (p) => p) => {
  const checker = createTraceChecker(glyph);
  const results = [];
  for (const stroke of glyph.strokes) {
    for (const p of sampleTraceStroke(stroke.d)) results.push(checker.addPoint(jitter(p)));
  }
  return { checker, results };
};

describe('createTraceChecker', () => {
  it('completes a perfect trace, stroke by stroke', () => {
    const { results } = traceAll(lineGlyph);
    expect(results.at(-1)).toMatchObject({ strokeDone: true, allDone: true, hint: null });
    expect(results.filter((r) => r.strokeDone)).toHaveLength(1);
  });

  it('completes a shaky trace within T', () => {
    let i = 0;
    const { results } = traceAll(lineGlyph, (p) => {
      i++;
      return { x: p.x + (i % 2 === 0 ? 5 : -5), y: p.y + (i % 3 === 0 ? 6 : -4) };
    });
    expect(results.at(-1)).toMatchObject({ allDone: true, hint: null });
  });

  it('hints start and does not advance from a wrong start', () => {
    const checker = createTraceChecker(lineGlyph);
    const first = checker.addPoint({ x: 70, y: 70 });
    expect(first).toMatchObject({ strokeDone: false, allDone: false, hint: 'start' });
    const started = checker.addPoint({ x: 20, y: 50 });
    expect(started.hint).toBeNull();
  });

  it('hints direction and does not advance on a reversed trace', () => {
    const checker = createTraceChecker(lineGlyph);
    expect(checker.addPoint({ x: 20, y: 50 }).hint).toBeNull();
    const reversed = checker.addPoint({ x: 80, y: 50 });
    expect(reversed).toMatchObject({ strokeDone: false, hint: 'direction' });
    expect(checker.addPoint({ x: 26, y: 50 }).hint).toBeNull();
  });

  it('forgives one skipped checkpoint', () => {
    const checker = createTraceChecker(diagGlyph);
    const cps = sampleTraceStroke(diagGlyph.strokes[0]?.d as string);
    checker.addPoint(cps[0] as TracePoint);
    checker.addPoint(cps[1] as TracePoint);
    checker.addPoint(cps[2] as TracePoint);
    // Jump over checkpoint 3 straight to 4: one skip, still advancing.
    const jumped = checker.addPoint(cps[4] as TracePoint);
    expect(jumped.hint).toBeNull();
    for (const p of cps.slice(5)) checker.addPoint(p);
    expect(checker.addPoint(cps.at(-1) as TracePoint)).toMatchObject({ allDone: true });
  });

  it('does not forgive two skipped checkpoints', () => {
    const checker = createTraceChecker(diagGlyph);
    const cps = sampleTraceStroke(diagGlyph.strokes[0]?.d as string);
    checker.addPoint(cps[0] as TracePoint);
    checker.addPoint(cps[1] as TracePoint);
    checker.addPoint(cps[2] as TracePoint);
    // Jump over checkpoints 3 and 4 straight to 5: no advance.
    const jumped = checker.addPoint(cps[5] as TracePoint);
    expect(jumped).toMatchObject({ strokeDone: false, hint: 'direction' });
    expect(checker.addPoint(cps[3] as TracePoint).hint).toBeNull();
    for (const p of cps.slice(4)) checker.addPoint(p);
    expect(checker.addPoint(cps.at(-1) as TracePoint)).toMatchObject({ allDone: true });
  });

  it('completes multi-stroke letters (k, t, E) with each stroke starting at its own dot', () => {
    for (const glyph of [
      TRACE_GLYPHS_LOWER.k as TraceGlyph,
      TRACE_GLYPHS_LOWER.t as TraceGlyph,
      TRACE_GLYPHS_UPPER.E as TraceGlyph,
    ]) {
      const { results } = traceAll(glyph);
      expect(results.at(-1)).toMatchObject({ allDone: true, hint: null });
      expect(results.filter((r) => r.strokeDone)).toHaveLength(glyph.strokes.length);
    }
  });

  it('resetStroke only resets the current stroke (pointercancel)', () => {
    const glyph = TRACE_GLYPHS_LOWER.k as TraceGlyph;
    const checker = createTraceChecker(glyph);
    const first = sampleTraceStroke(glyph.strokes[0]?.d as string);
    for (const p of first) checker.addPoint(p);
    // Stroke 0 done; start stroke 1, then cancel mid-stroke.
    const second = sampleTraceStroke(glyph.strokes[1]?.d as string);
    checker.addPoint(second[0] as TracePoint);
    checker.addPoint(second[1] as TracePoint);
    checker.resetStroke();
    // The cancelled stroke restarts at its own start dot; a point far from it hints start.
    expect(checker.addPoint({ x: 10, y: 10 }).hint).toBe('start');
    for (const p of second) checker.addPoint(p);
    expect(checker.addPoint(second.at(-1) as TracePoint)).toMatchObject({ allDone: true });
  });

  it('re-touching the start dot mid-stroke is a harmless resume, not a direction error', () => {
    const lowerA = TRACE_GLYPHS_LOWER.a as TraceGlyph;
    const checker = createTraceChecker(lowerA);
    const cps = sampleTraceStroke(lowerA.strokes[0]?.d as string);
    expect(checker.addPoint(cps[0] as TracePoint).strokeDone).toBe(false);
    expect(checker.addPoint(cps[1] as TracePoint).strokeDone).toBe(false);
    expect(checker.addPoint(cps[2] as TracePoint).strokeDone).toBe(false);
    const start = lowerA.strokes[0]?.start as readonly [number, number];
    const resumed = checker.addPoint({ x: start[0], y: start[1] });
    expect(resumed.hint).toBeNull();
    expect(resumed.strokeDone).toBe(false);
    // Progress survived the lift: walk the remaining checkpoints of stroke 0,
    // then stroke 1 (the stick) to finish the letter.
    let last = checker.addPoint(cps[3] as TracePoint);
    for (const p of cps.slice(4)) last = checker.addPoint(p);
    expect(last).toMatchObject({ strokeDone: true });
    const stick = sampleTraceStroke(lowerA.strokes[1]?.d as string);
    for (const p of stick) last = checker.addPoint(p);
    expect(last).toMatchObject({ allDone: true });
  });

  it('completes a dense pointer stream (real drag points between checkpoints)', () => {
    // A real drag feeds points between checkpoints, not the checkpoints
    // themselves — and on a long stroke those sit further than T from the
    // next checkpoint. Regression: the 'A' apex used to read as going
    // backwards (checkpoints 14 apart along the stroke, 4.8 across the
    // corner) and the pad auto-demoed mid-drag; the 'a' circle closes on
    // its own start dot, which used to read as a reversal.
    for (const glyph of [TRACE_GLYPHS_UPPER.A as TraceGlyph, TRACE_GLYPHS_LOWER.a as TraceGlyph]) {
      const checker = createTraceChecker(glyph);
      const pts = sampleTraceStroke(glyph.strokes[0]?.d as string);
      const dense: TracePoint[] = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i] as TracePoint;
        const b = pts[i + 1] as TracePoint;
        for (let s = 0; s < 4; s++) {
          dense.push({ x: a.x + ((b.x - a.x) * s) / 4, y: a.y + ((b.y - a.y) * s) / 4 });
        }
      }
      dense.push(pts[pts.length - 1] as TracePoint);
      const results: TraceProgress[] = [];
      for (const p of dense) {
        const r = checker.addPoint(p);
        results.push(r);
        if (r.strokeDone) break;
      }
      expect(results.at(-1)).toMatchObject({ strokeDone: true });
      expect(results.every((r) => r.hint === null)).toBe(true);
    }
  });

  it('a fast drag (sparse samples 4 and 6 units apart) completes every glyph without a hint', () => {
    // R246 (2): the reviewer's simulation showed 45/260 misses at 4
    // units/event and 110/260 at 6 — a fast drag's samples jump
    // checkpoints, and the checker counted one miss per point. Sparse
    // samples along the path are a fast drag, not a jump: they must pass.
    for (const gap of [4, 6]) {
      let hints = 0;
      let done = 0;
      let strokes = 0;
      for (const glyphs of [TRACE_GLYPHS_LOWER, TRACE_GLYPHS_UPPER]) {
        for (const glyph of Object.values(glyphs) as TraceGlyph[]) {
          const checker = createTraceChecker(glyph);
          for (const stroke of glyph.strokes) {
            strokes++;
            const total = tracePathArc(stroke.d).total;
            const samples = sampleTraceStroke(stroke.d, Math.max(2, Math.floor(total / gap) + 1));
            // Stop at strokeDone, as the pad does (R246 (1) ends the drag
            // there): the tail samples of a finished stroke are never fed
            // to the next stroke's checker.
            for (const p of samples) {
              const r = checker.addPoint(p);
              if (r.hint !== null) hints++;
              if (r.strokeDone) {
                done++;
                break;
              }
            }
          }
        }
      }
      expect(hints, `gap ${gap}: fast-drag hints`).toBe(0);
      expect(done, `gap ${gap}: strokes completed`).toBe(strokes);
    }
  });

  it('completes the real a and g glyphs (single-storey)', () => {
    for (const letter of ['a', 'g'] as const) {
      const { results } = traceAll(TRACE_GLYPHS_LOWER[letter] as TraceGlyph);
      expect(results.at(-1)).toMatchObject({ allDone: true });
    }
  });

  it('ends the stroke after TRACE_OFF_DIST_TOTAL off-path travel (R278 anti-fill)', () => {
    // A zigzag scribble used to complete letters by luck; off-path travel
    // now ends the stroke (and hints 'direction'), so the child restarts
    // it at its dot. The excursion grows ~5 per point and ends the stroke
    // on the third one (≥ 25 units).
    const checker = createTraceChecker(lineGlyph);
    const cps = sampleTraceStroke(lineGlyph.strokes[0]?.d as string);
    for (const p of cps.slice(0, 3)) checker.addPoint(p);
    const off: TracePoint[] = [
      { x: 40, y: 65 },
      { x: 45, y: 65 },
      { x: 50, y: 65 },
    ];
    expect(checker.addPoint(off[0] as TracePoint)).toMatchObject({ strokeDone: false, hint: null });
    expect(checker.addPoint(off[1] as TracePoint)).toMatchObject({ strokeDone: false, hint: null });
    expect(checker.addPoint(off[2] as TracePoint)).toMatchObject({
      strokeDone: false,
      hint: 'direction',
    });
    // Progress is gone: the next checkpoint now reads as a wrong start.
    expect(checker.addPoint(cps[3] as TracePoint)).toMatchObject({ hint: 'start' });
    // Restarting at the dot works, and the stroke still completes.
    expect(checker.addPoint(cps[0] as TracePoint).hint).toBeNull();
    let last = checker.addPoint(cps[1] as TracePoint);
    for (const p of cps.slice(2)) last = checker.addPoint(p);
    expect(last).toMatchObject({ allDone: true });
  });

  it('a short off-path wobble does not end the stroke (R278 anti-fill)', () => {
    // One wobble 15 off the line and back: ~16 units of excursion, under
    // the 25 budget, so the stroke survives and still completes.
    const checker = createTraceChecker(lineGlyph);
    const cps = sampleTraceStroke(lineGlyph.strokes[0]?.d as string);
    for (const p of cps.slice(0, 3)) checker.addPoint(p);
    expect(checker.addPoint({ x: 40, y: 65 })).toMatchObject({ hint: null });
    expect(checker.addPoint(cps[3] as TracePoint).hint).toBeNull();
    let last = checker.addPoint(cps[4] as TracePoint);
    for (const p of cps.slice(5)) last = checker.addPoint(p);
    expect(last).toMatchObject({ allDone: true });
  });

  it('going back over a passed checkpoint ends the stroke (R278 anti-fill)', () => {
    // A zigzag's return sweep used to bank the progress its outward sweep
    // made. Back to checkpoint 2, far from the start dot so it is a
    // reversal, not a resume: the stroke ends and hints 'direction'.
    const checker = createTraceChecker(lineGlyph);
    const cps = sampleTraceStroke(lineGlyph.strokes[0]?.d as string);
    for (const p of cps.slice(0, 7)) checker.addPoint(p);
    expect(checker.addPoint({ x: 33, y: 50 })).toMatchObject({
      strokeDone: false,
      hint: 'direction',
    });
    // Progress is gone: the next checkpoint now reads as a wrong start.
    expect(checker.addPoint(cps[7] as TracePoint)).toMatchObject({ hint: 'start' });
    // Restarting at the dot works, and the stroke still completes.
    expect(checker.addPoint(cps[0] as TracePoint).hint).toBeNull();
    let last = checker.addPoint(cps[1] as TracePoint);
    for (const p of cps.slice(2)) last = checker.addPoint(p);
    expect(last).toMatchObject({ allDone: true });
  });

  it('a stroke does not start after 200 units of off-path wandering, until a new drag begins (R278 anti-fill)', () => {
    const checker = createTraceChecker(lineGlyph);
    // Wander the frame off the line for ~256 units, then arrive at the dot:
    // the dot will not start the stroke.
    const wander: TracePoint[] = [];
    for (let x = 8; x <= 92; x += 8) wander.push({ x, y: 80 });
    for (let x = 92; x >= 8; x -= 8) wander.push({ x, y: 88 });
    for (let x = 8; x <= 92; x += 8) wander.push({ x, y: 80 });
    for (const p of wander) checker.addPoint(p);
    expect(checker.addPoint({ x: 20, y: 50 })).toMatchObject({ hint: 'start' });
    // A new drag (lift and put down) starts fresh: the dot starts the stroke.
    checker.beginDrag();
    expect(checker.addPoint({ x: 20, y: 50 }).hint).toBeNull();
    const cps = sampleTraceStroke(lineGlyph.strokes[0]?.d as string);
    let last = checker.addPoint(cps[1] as TracePoint);
    for (const p of cps.slice(2)) last = checker.addPoint(p);
    expect(last).toMatchObject({ allDone: true });
  });

  it('a zigzag scribble across the whole pad completes no glyph (R260 anti-fill)', () => {
    // Horizontal sweeps, rows 4 apart (~946 points): before the fix this
    // completed 10/52 glyphs (c, l, s, z, C, I, L, S, T, Z) by hitting
    // their checkpoints in sweep order.
    const pts: TracePoint[] = [];
    let dir = 1;
    for (let y = 8; y <= 92; y += 4) {
      const xs: number[] = [];
      for (let x = 8; x <= 92; x += 2) xs.push(x);
      if (dir < 0) xs.reverse();
      for (const x of xs) pts.push({ x, y });
      dir *= -1;
    }
    for (const glyphs of [TRACE_GLYPHS_LOWER, TRACE_GLYPHS_UPPER]) {
      for (const glyph of Object.values(glyphs) as TraceGlyph[]) {
        const checker = createTraceChecker(glyph);
        let last = checker.addPoint(pts[0] as TracePoint);
        for (const p of pts.slice(1)) {
          last = checker.addPoint(p);
          if (last.allDone) break;
        }
        expect(last.allDone, glyph.letter).toBe(false);
      }
    }
  });

  it('a fast zigzag (8 and 12 units/event, horizontal and vertical, 1 and 3 drags) completes no glyph (R278 anti-fill)', () => {
    // A fast scribble's samples are sparse, so counting off-path points
    // let it through (R278: horizontal 12 u/ev passed c s z S Z, vertical
    // passed l w M N W). Counting off-path distance, ending the stroke on
    // a reversal, and refusing a start after 200 units of wandering block
    // every variant; each runs all 52 glyphs and none may complete.
    const zigzag = (step: number, vertical: boolean): TracePoint[] => {
      const pts: TracePoint[] = [];
      let dir = 1;
      for (let fixed = 8; fixed <= 92; fixed += 4) {
        const range: number[] = [];
        for (let v = 8; v <= 92; v += step) range.push(v);
        if (dir < 0) range.reverse();
        for (const v of range) pts.push(vertical ? { x: fixed, y: v } : { x: v, y: fixed });
        dir = -dir;
      }
      return pts;
    };
    for (const step of [8, 12]) {
      for (const vertical of [false, true]) {
        for (const strokes of [1, 3]) {
          const pts = zigzag(step, vertical);
          for (const glyphs of [TRACE_GLYPHS_LOWER, TRACE_GLYPHS_UPPER]) {
            for (const glyph of Object.values(glyphs) as TraceGlyph[]) {
              const checker = createTraceChecker(glyph);
              let last = checker.addPoint(pts[0] as TracePoint);
              for (let s = 0; s < strokes && !last.allDone; s++) {
                for (const p of pts) {
                  last = checker.addPoint(p);
                  if (last.allDone) break;
                }
              }
              expect(
                last.allDone,
                `${vertical ? 'V' : 'H'} step=${step} x${strokes} ${glyph.letter}`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});
