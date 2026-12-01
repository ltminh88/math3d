// Trace glyphs, uppercase (expansion Phase 3A): hand-authored ball-and-stick
// print capitals on a 0 0 100 100 viewBox — cap top 15, baseline 75,
// descenders (J, Q) to 92. Same rules as the lowercase file: absolute M/L/C/Q
// only, `start` is the first point of `d`, never traced from the book or a
// font file. The reviewer eyeballs all 52 on the contact sheet.
import type { TraceGlyph } from './trace-glyphs-lower';
import type { TraceGlyphStroke } from './trace-glyphs-lower';

const s = (d: string, start: readonly [number, number]): TraceGlyphStroke => ({ d, start });

export const TRACE_GLYPHS_UPPER: Readonly<Record<string, TraceGlyph>> = Object.freeze({
  A: {
    letter: 'A',
    strokes: [s('M 28 75 L 50 15 L 72 75', [28, 75]), s('M 38 52 L 62 52', [38, 52])],
  },
  B: {
    letter: 'B',
    strokes: [
      s('M 28 15 L 28 75', [28, 15]),
      s(
        'M 28 15 C 50 12 66 20 66 32 C 66 42 56 46 48 46 C 60 46 70 54 70 62 C 70 72 56 76 28 75',
        [28, 15],
      ),
    ],
  },
  C: {
    letter: 'C',
    strokes: [s('M 70 28 C 62 16 44 14 34 24 C 24 34 24 60 34 70 C 44 78 62 78 70 66', [70, 28])],
  },
  D: {
    letter: 'D',
    strokes: [
      s('M 28 15 L 28 75', [28, 15]),
      s('M 28 15 C 52 15 72 28 72 45 C 72 62 52 75 28 75', [28, 15]),
    ],
  },
  E: {
    letter: 'E',
    strokes: [s('M 68 15 L 28 15 L 28 75 L 68 75', [68, 15]), s('M 28 45 L 56 45', [28, 45])],
  },
  F: {
    letter: 'F',
    strokes: [s('M 68 15 L 28 15 L 28 75', [68, 15]), s('M 28 45 L 56 45', [28, 45])],
  },
  G: {
    letter: 'G',
    strokes: [
      s(
        'M 68 30 C 60 18 44 15 34 24 C 24 34 24 60 34 70 C 44 78 60 78 68 68 L 68 52 L 52 52',
        [68, 30],
      ),
    ],
  },
  H: {
    letter: 'H',
    strokes: [
      s('M 28 15 L 28 75', [28, 15]),
      s('M 72 15 L 72 75', [72, 15]),
      s('M 28 45 L 72 45', [28, 45]),
    ],
  },
  I: {
    letter: 'I',
    strokes: [
      s('M 30 15 L 70 15', [30, 15]),
      s('M 50 15 L 50 75', [50, 15]),
      s('M 30 75 L 70 75', [30, 75]),
    ],
  },
  J: {
    letter: 'J',
    strokes: [
      s('M 62 15 L 62 68 C 62 76 52 80 44 76 C 38 73 36 68 38 62', [62, 15]),
      s('M 38 15 L 70 15', [38, 15]),
    ],
  },
  K: {
    letter: 'K',
    strokes: [s('M 28 15 L 28 75', [28, 15]), s('M 66 15 L 40 42 L 66 75', [66, 15])],
  },
  L: {
    letter: 'L',
    strokes: [s('M 28 15 L 28 75', [28, 15]), s('M 28 75 L 68 75', [28, 75])],
  },
  M: {
    letter: 'M',
    strokes: [s('M 28 75 L 28 15 L 50 55 L 72 15 L 72 75', [28, 75])],
  },
  N: {
    letter: 'N',
    strokes: [s('M 28 75 L 28 15 L 72 75 L 72 15', [28, 75])],
  },
  O: {
    letter: 'O',
    strokes: [
      s(
        'M 50 15 C 66 15 74 30 74 45 C 74 62 66 75 50 75 C 34 75 26 62 26 45 C 26 30 34 15 50 15',
        [50, 15],
      ),
    ],
  },
  P: {
    letter: 'P',
    strokes: [
      s('M 28 15 L 28 75', [28, 15]),
      s('M 28 15 C 52 12 70 22 70 34 C 70 46 56 50 28 48', [28, 15]),
    ],
  },
  Q: {
    letter: 'Q',
    strokes: [
      s(
        'M 50 15 C 66 15 74 30 74 45 C 74 62 66 75 50 75 C 34 75 26 62 26 45 C 26 30 34 15 50 15',
        [50, 15],
      ),
      s('M 58 62 L 74 80', [58, 62]),
    ],
  },
  R: {
    letter: 'R',
    strokes: [
      s('M 28 15 L 28 75', [28, 15]),
      s('M 28 15 C 52 12 70 22 70 34 C 70 46 56 50 28 48', [28, 15]),
      s('M 46 48 L 70 75', [46, 48]),
    ],
  },
  S: {
    letter: 'S',
    strokes: [
      s(
        'M 66 26 C 58 16 42 15 34 22 C 26 30 30 40 42 44 C 56 48 68 52 66 62 C 64 72 50 77 38 73',
        [66, 26],
      ),
    ],
  },
  T: {
    letter: 'T',
    strokes: [s('M 28 15 L 72 15', [28, 15]), s('M 50 15 L 50 75', [50, 15])],
  },
  U: {
    letter: 'U',
    strokes: [s('M 28 15 L 28 62 C 28 72 38 76 50 76 C 62 76 72 72 72 62 L 72 15', [28, 15])],
  },
  V: {
    letter: 'V',
    strokes: [s('M 28 15 L 50 75', [28, 15]), s('M 50 75 L 72 15', [50, 75])],
  },
  W: {
    letter: 'W',
    strokes: [s('M 24 15 L 34 75 L 50 35 L 66 75 L 76 15', [24, 15])],
  },
  X: {
    letter: 'X',
    strokes: [s('M 28 15 L 72 75', [28, 15]), s('M 72 15 L 28 75', [72, 15])],
  },
  Y: {
    letter: 'Y',
    strokes: [s('M 28 15 L 50 42 L 72 15', [28, 15]), s('M 50 42 L 50 75', [50, 42])],
  },
  Z: {
    letter: 'Z',
    strokes: [s('M 28 15 L 72 15 L 28 75 L 72 75', [28, 15])],
  },
});
