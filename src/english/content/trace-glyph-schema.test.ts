// Trace glyph schema (Phase 3A): every hand-authored glyph must be
// traceable — a start dot on its own path, strokes the checker can flatten,
// all points inside the 0 0 100 100 viewBox. The shapes themselves (is this
// 'a' single-storey? does 'b' face the right way?) are eyeballed on the
// contact sheet, not asserted here.
import { describe, expect, it } from 'vitest';
import { ALPHABET } from '../engine/items/item-shared';
import { flattenTracePath } from '../engine/trace-stroke-geometry';
import { TRACE_GLYPHS_LOWER, type TraceGlyph } from './trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from './trace-glyphs-upper';

const checkGlyph = (glyph: TraceGlyph): void => {
  expect(glyph.strokes.length, `${glyph.letter}: at least one stroke`).toBeGreaterThanOrEqual(1);
  for (const [i, stroke] of glyph.strokes.entries()) {
    // Only absolute M/L/C/Q/Z — the pure checker flattens exactly these.
    expect(stroke.d, `${glyph.letter} stroke ${i}: commands`).not.toMatch(/[a-z]/);
    expect(stroke.d, `${glyph.letter} stroke ${i}: no relative commands`).not.toMatch(/[mlcq]/);
    const points = flattenTracePath(stroke.d);
    expect(points.length, `${glyph.letter} stroke ${i}: path has points`).toBeGreaterThan(0);
    for (const p of points) {
      expect(p.x, `${glyph.letter} stroke ${i}: x in viewBox`).toBeGreaterThanOrEqual(0);
      expect(p.x, `${glyph.letter} stroke ${i}: x in viewBox`).toBeLessThanOrEqual(100);
      expect(p.y, `${glyph.letter} stroke ${i}: y in viewBox`).toBeGreaterThanOrEqual(0);
      expect(p.y, `${glyph.letter} stroke ${i}: y in viewBox`).toBeLessThanOrEqual(100);
    }
    // The start dot sits on its own path (within 2 units of a flattened point).
    const start = { x: stroke.start[0], y: stroke.start[1] };
    const nearest = Math.min(...points.map((p) => Math.hypot(p.x - start.x, p.y - start.y)));
    expect(nearest, `${glyph.letter} stroke ${i}: start dot on the path`).toBeLessThanOrEqual(2);
  }
};

describe('trace glyphs', () => {
  it('has all 26 lowercase glyphs', () => {
    for (const letter of ALPHABET.split('')) {
      const glyph = TRACE_GLYPHS_LOWER[letter];
      expect(glyph, `lowercase ${letter} exists`).toBeDefined();
      checkGlyph(glyph as TraceGlyph);
    }
  });

  it('has all 26 uppercase glyphs', () => {
    for (const letter of ALPHABET.toUpperCase().split('')) {
      const glyph = TRACE_GLYPHS_UPPER[letter];
      expect(glyph, `uppercase ${letter} exists`).toBeDefined();
      checkGlyph(glyph as TraceGlyph);
    }
  });

  it('a and g are single-storey: circle plus one stick/tail stroke', () => {
    expect(TRACE_GLYPHS_LOWER['a']?.strokes.length).toBe(2);
    expect(TRACE_GLYPHS_LOWER['g']?.strokes.length).toBe(2);
  });
});
