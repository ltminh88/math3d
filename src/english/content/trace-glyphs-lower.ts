// Trace glyphs, lowercase (expansion Phase 3A): hand-authored ball-and-stick
// print letters on a 0 0 100 100 viewBox — cap top 15, x-height top 30,
// baseline 75, descenders to 92. Single-storey a/g, as in the book's print
// (Q4). Never traced from the book or a font file: every path below was
// written by hand from the stroke order (start dot first, direction checked
// in the schema test + the contact sheet the reviewer eyeballs).
//
// A stroke is one pen-down run: `d` uses absolute M/L/C/Q only (the pure
// checker flattens them, no DOM), `start` is the first point of `d` — the
// green numbered dot the child begins from.

export interface TraceGlyphStroke {
  readonly d: string;
  readonly start: readonly [number, number];
}

export interface TraceGlyph {
  readonly letter: string;
  readonly strokes: readonly TraceGlyphStroke[];
}

const s = (d: string, start: readonly [number, number]): TraceGlyphStroke => ({ d, start });

export const TRACE_GLYPHS_LOWER: Readonly<Record<string, TraceGlyph>> = Object.freeze({
  a: {
    letter: 'a',
    strokes: [
      s(
        'M 66 32 C 60 26 48 26 40 32 C 30 40 30 62 40 70 C 48 76 60 76 66 70 C 72 64 72 40 66 32',
        [66, 32],
      ),
      s('M 66 32 L 66 75', [66, 32]),
    ],
  },
  b: {
    letter: 'b',
    strokes: [
      s('M 25 15 L 25 75', [25, 15]),
      s('M 25 44 C 40 40 62 42 62 58 C 62 70 48 75 25 75', [25, 44]),
    ],
  },
  c: {
    letter: 'c',
    strokes: [s('M 68 36 C 60 28 44 26 36 34 C 28 42 28 62 36 70 C 44 76 58 76 66 70', [68, 36])],
  },
  d: {
    letter: 'd',
    strokes: [
      s(
        'M 52 28 C 62 28 70 36 70 52 C 70 66 62 74 52 74 C 42 74 34 66 34 52 C 34 36 42 28 52 28',
        [52, 28],
      ),
      s('M 68 15 L 68 75', [68, 15]),
    ],
  },
  e: {
    letter: 'e',
    strokes: [
      s(
        'M 66 48 L 36 48 C 32 62 40 74 52 74 C 64 74 70 64 70 54 C 70 40 58 28 46 30 C 38 32 34 38 34 46',
        [66, 48],
      ),
    ],
  },
  f: {
    letter: 'f',
    strokes: [
      s('M 38 74 C 38 50 38 28 44 20 C 48 15 56 14 62 18', [38, 74]),
      s('M 28 40 L 52 40', [28, 40]),
    ],
  },
  g: {
    letter: 'g',
    strokes: [
      s(
        'M 66 32 C 60 26 48 26 40 32 C 30 40 30 62 40 70 C 48 76 60 76 66 70 C 72 64 72 40 66 32',
        [66, 32],
      ),
      s('M 66 56 C 66 72 60 88 48 91 C 40 93 34 90 32 84', [66, 56]),
    ],
  },
  h: {
    letter: 'h',
    strokes: [
      s('M 25 15 L 25 75', [25, 15]),
      s('M 25 46 C 25 34 34 30 42 30 C 52 30 56 38 56 48 L 56 75', [25, 46]),
    ],
  },
  i: {
    letter: 'i',
    strokes: [s('M 40 34 L 40 72', [40, 34]), s('M 40 22 L 40 23', [40, 22])],
  },
  j: {
    letter: 'j',
    strokes: [s('M 58 32 L 58 84 C 58 90 52 93 46 91', [58, 32]), s('M 58 21 L 58 22', [58, 21])],
  },
  k: {
    letter: 'k',
    strokes: [s('M 25 15 L 25 75', [25, 15]), s('M 58 32 L 38 54 L 58 75', [58, 32])],
  },
  l: {
    letter: 'l',
    strokes: [s('M 40 15 L 40 70 C 40 74 44 76 48 75', [40, 15])],
  },
  m: {
    letter: 'm',
    strokes: [
      s('M 25 30 L 25 75', [25, 30]),
      s('M 25 36 C 25 30 32 28 38 30 C 46 32 48 40 48 48 L 48 75', [25, 36]),
      s('M 48 36 C 48 30 55 28 61 30 C 69 32 71 40 71 48 L 71 75', [48, 36]),
    ],
  },
  n: {
    letter: 'n',
    strokes: [
      s('M 25 30 L 25 75', [25, 30]),
      s('M 25 36 C 25 30 32 28 40 30 C 50 32 54 40 54 48 L 54 75', [25, 36]),
    ],
  },
  o: {
    letter: 'o',
    strokes: [
      s(
        'M 50 28 C 60 28 70 38 70 52 C 70 66 60 74 50 74 C 40 74 30 66 30 52 C 30 38 40 28 50 28',
        [50, 28],
      ),
    ],
  },
  p: {
    letter: 'p',
    strokes: [
      s('M 25 30 L 25 92', [25, 30]),
      s('M 25 44 C 40 40 62 42 62 58 C 62 70 48 74 25 74', [25, 44]),
    ],
  },
  q: {
    letter: 'q',
    strokes: [
      s(
        'M 52 28 C 62 28 70 36 70 52 C 70 66 62 74 52 74 C 42 74 34 66 34 52 C 34 36 42 28 52 28',
        [52, 28],
      ),
      s('M 68 32 L 68 92', [68, 32]),
    ],
  },
  r: {
    letter: 'r',
    strokes: [
      s('M 25 30 L 25 75', [25, 30]),
      s('M 25 38 C 25 32 32 28 40 30 C 48 32 52 38 52 46', [25, 38]),
    ],
  },
  s: {
    letter: 's',
    strokes: [
      s(
        'M 62 34 C 54 28 40 28 36 36 C 32 44 40 50 50 52 C 62 54 68 60 64 68 C 60 75 46 76 38 70',
        [62, 34],
      ),
    ],
  },
  t: {
    letter: 't',
    strokes: [s('M 42 18 L 42 70 C 42 74 46 76 50 75', [42, 18]), s('M 28 42 L 56 42', [28, 42])],
  },
  u: {
    letter: 'u',
    strokes: [
      s('M 26 32 L 26 64 C 26 72 34 76 42 76 C 52 76 58 72 58 64 L 58 32', [26, 32]),
      s('M 58 32 L 58 75', [58, 32]),
    ],
  },
  v: {
    letter: 'v',
    strokes: [s('M 26 32 L 42 75', [26, 32]), s('M 42 75 L 58 32', [42, 75])],
  },
  w: {
    letter: 'w',
    strokes: [s('M 20 32 L 30 75 L 40 42 L 50 75 L 60 32', [20, 32])],
  },
  x: {
    letter: 'x',
    strokes: [s('M 26 32 L 54 72', [26, 32]), s('M 54 32 L 26 72', [54, 32])],
  },
  y: {
    letter: 'y',
    strokes: [s('M 26 32 L 42 68 L 58 32', [26, 32]), s('M 42 68 C 40 80 34 90 26 92', [42, 68])],
  },
  z: {
    letter: 'z',
    strokes: [s('M 26 32 L 54 32 L 26 72 L 54 72', [26, 32])],
  },
});
