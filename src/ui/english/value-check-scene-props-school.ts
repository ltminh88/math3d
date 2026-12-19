// School things for the value-check scenes, each drawn big and plain enough to name at a
// glance in a scene the size of a child's hand.
import { at, circ, ell, line, path, poly, rect, spin } from './value-check-scene-shapes';

export const pencil = (x: number, y: number, deg = 0, color = '#f2b705'): string =>
  spin(
    deg,
    x,
    y,
    rect(x - 3, y - 18, 6, 30, color, 2) +
      poly(`${x - 3},${y + 12} ${x + 3},${y + 12} ${x},${y + 21}`, '#f6d7b0') +
      poly(`${x - 1.4},${y + 17} ${x + 1.4},${y + 17} ${x},${y + 21}`, '#333') +
      rect(x - 3, y - 21, 6, 5, '#f28bb4', 2),
  );

export const ruler = (x: number, y: number, deg = 0): string =>
  spin(
    deg,
    x,
    y,
    rect(x - 4, y - 20, 8, 40, '#e8c07d', 2) +
      [-14, -7, 0, 7, 14].map((dy) => line(x - 4, y + dy, x, y + dy, '#a87c3f', 1.6)).join(''),
  );

export const book = (x: number, y: number, color = '#38618c', deg = 0, s = 1): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      rect(-14, -18, 28, 36, color, 3) +
        rect(-14, -18, 6, 36, '#00000030', 3) +
        rect(-4, -12, 14, 4, '#fff6e0', 2) +
        rect(-4, -5, 10, 3, '#fff6e0', 1.5) +
        circ(3, 8, 6, '#fff6e0'),
    ),
    ` scale(${s})`,
  );

export const openBook = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    poly('-26,10 -26,-12 0,-6 0,14', '#fffaf0') +
      poly('26,10 26,-12 0,-6 0,14', '#fdf0d8') +
      path('M-26 10 L0 14 L26 10', '#38618c', 4) +
      line(0, -6, 0, 14, '#cbb894', 3) +
      [-6, 0, 6]
        .map(
          (dy) =>
            line(-21, dy, -5, dy + 3, '#b9a888', 2.4) + line(5, dy + 3, 21, dy, '#b9a888', 2.4),
        )
        .join(''),
    ` scale(${s})`,
  );

/** Loose scribble strokes over a page. */
export const scribble = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    path('M-18 -8 l9 12 l7 -14 l8 13 l8 -11', '#444', 3) +
      path('M-16 8 q8 -12 16 0 q8 12 16 -2', '#c0392b', 3) +
      path('M-12 -14 q14 16 26 4', '#38618c', 3),
    ` scale(${s})`,
  );

export const bag = (x: number, y: number, color = '#d94f70', deg = 0, open = false): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      path('M-10 -30 q10 -12 20 0', '#8c2f47', 5) +
        rect(-22, -32, 44, 46, color, 12) +
        (open ? ell(0, -32, 20, 7, '#5e2133') : rect(-22, -32, 44, 12, '#00000022', 6)) +
        rect(-13, -8, 26, 20, '#f6c453', 7) +
        line(-13, -1, 13, -1, '#c9932b', 3) +
        circ(0, 5, 4, '#fff6e0'),
    ),
  );

export const caseBox = (x: number, y: number, color = '#2a9d8f'): string =>
  at(
    x,
    y,
    rect(-24, -10, 48, 20, color, 6) +
      rect(-24, -10, 48, 7, '#00000022', 3) +
      rect(-7, -13, 14, 6, '#1d6f65', 3) +
      circ(0, 2, 5, '#fff6e0'),
  );

export const desk = (x: number, y: number, w = 92): string =>
  at(
    x,
    y,
    rect(-w / 2, -6, w, 9, '#b07a45', 3) +
      rect(-w / 2 + 5, 3, 8, 34, '#8a5c32') +
      rect(w / 2 - 13, 3, 8, 34, '#8a5c32') +
      rect(-w / 2 + 12, 6, w - 24, 10, '#9a6a3c', 3),
  );

export const chair = (x: number, y: number, color = '#4a7fb5'): string =>
  at(
    x,
    y,
    rect(-17, -46, 34, 30, color, 7) +
      rect(-12, -41, 24, 20, '#ffffff33', 5) +
      rect(-19, -14, 38, 8, color, 4) +
      line(-15, -6, -15, 24, '#6b5636', 5) +
      line(15, -6, 15, 24, '#6b5636', 5),
  );

export const puddle = (x: number, y: number, w = 46): string =>
  ell(x, y, w, 10, '#7fb8d9') +
  ell(x - w * 0.3, y - 3, w * 0.4, 5, '#a5d3ea') +
  ell(x + w * 0.5, y + 5, 9, 3.5, '#7fb8d9');
