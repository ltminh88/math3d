// Street things for the value-check scenes. The bin, the tree and the houses are drawn
// deliberately oversized: at board size they are what makes these scenes read.
import { at, circ, ell, line, path, poly, rect, spin } from './value-check-scene-shapes';

/** A street bin, big enough to be the point of a scene. */
export const binProp = (x: number, y: number, s = 1, deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      -20,
      poly('-20,-52 20,-52 16,0 -16,0', '#2f7d5b') +
        [-11, 0, 11].map((dx) => line(dx, -48, dx * 0.85, -5, '#256a4c', 4)).join('') +
        rect(-24, -60, 48, 10, '#256a4c', 5) +
        ell(0, -60, 24, 6, '#1d5740') +
        rect(-8, -68, 16, 7, '#256a4c', 3) +
        circ(0, -28, 9, '#eaf5ee') +
        path('M-5 -24 l5 -9 l5 9 z', '#2f7d5b', 1, '#2f7d5b'),
    ),
    ` scale(${s})`,
  );

export const tree = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    rect(-5, -44, 10, 44, '#8a5c32', 4) +
      line(0, -36, -16, -54, '#8a5c32', 6) +
      line(0, -40, 15, -58, '#8a5c32', 6) +
      circ(-20, -62, 20, '#4c9455') +
      circ(20, -64, 21, '#4c9455') +
      circ(0, -80, 24, '#5cab64') +
      circ(-12, -74, 5, '#7fc46a') +
      circ(14, -86, 5, '#7fc46a') +
      circ(4, -64, 4, '#7fc46a'),
    ` scale(${s})`,
  );

export const house = (x: number, y: number, color = '#f2d5a0', roof = '#c0563b', s = 1): string =>
  at(
    x,
    y,
    rect(-30, -52, 60, 52, color) +
      poly('-38,-52 38,-52 0,-82', roof) +
      rect(14, -76, 9, 16, '#a89a8c') +
      rect(-8, -32, 17, 32, '#7a4a2b', 3) +
      circ(5, -16, 2.4, '#f2b705') +
      rect(-26, -44, 15, 15, '#bfe3f2', 2) +
      rect(13, -44, 15, 15, '#bfe3f2', 2) +
      line(-18.5, -44, -18.5, -29, '#fff', 2.5) +
      line(20.5, -44, 20.5, -29, '#fff', 2.5),
    ` scale(${s})`,
  );

export const broom = (x: number, y: number, deg = 24): string =>
  spin(
    deg,
    x,
    y,
    line(x, y - 62, x, y - 8, '#a9713f', 6) +
      poly(
        `${x - 6},${y - 12} ${x + 6},${y - 12} ${x + 15},${y + 8} ${x - 15},${y + 8}`,
        '#e0b45c',
      ) +
      [-10, -5, 0, 5, 10]
        .map((dx) => line(x + dx * 0.4, y - 8, x + dx, y + 8, '#b98c33', 2.4))
        .join(''),
  );

export const waterCan = (x: number, y: number, deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      rect(-14, -12, 28, 24, '#4a7fb5', 6) +
        path('M-10 -12 q10 -12 20 0', '#38618c', 5) +
        line(12, -6, 30, -18, '#38618c', 7) +
        ell(33, -19, 7, 5, '#2c4d70') +
        path('M-14 -6 q-10 4 -6 14', '#38618c', 5),
    ),
  );

/** Drops falling from (x, y). */
export const drops = (x: number, y: number): string =>
  [
    [0, 0],
    [9, 8],
    [-6, 12],
    [5, 20],
    [14, 18],
    [-2, 28],
  ]
    .map(([dx, dy]) => ell(x + (dx as number), y + (dy as number), 3, 5, '#5ea8d3'))
    .join('');

/** One crumpled bit of litter: a can, a bottle or a wrapper, by code. */
export const litter = (x: number, y: number, kind: 1 | 2 | 3, deg = 0): string => {
  const shapes = {
    1:
      rect(-6, -9, 12, 18, '#c0563b', 3) +
      rect(-6, -3, 12, 5, '#f2d5a0') +
      ell(0, -9, 6, 2.6, '#d8d2c8'),
    2:
      rect(-6, -6, 12, 16, '#6fb3c9', 4) +
      poly('-3,-6 3,-6 2,-14 -2,-14', '#6fb3c9') +
      rect(-3, -17, 6, 4, '#38618c', 1.5),
    3:
      poly('-11,4 -6,-7 2,-3 7,-9 12,2 4,7 -4,4', '#e8e2d4') +
      path('M-6 -4 l7 7 M4 -6 l-2 10', '#b9b2a6', 2),
  } as const;
  return at(x, y, spin(deg, 0, 0, shapes[kind]));
};

export const fence = (y: number, gap = false): string =>
  [8, 34, 60, 140, 166, 192]
    .concat(gap ? [] : [86, 112])
    .map((x) => rect(x - 6, y - 54, 12, 54, '#e8ddc8', 5))
    .join('') +
  rect(0, y - 42, 200, 7, '#d8c9ae') +
  rect(0, y - 18, 200, 7, '#d8c9ae') +
  (gap ? '' : rect(80, y - 58, 42, 58, '#cbb894', 6) + circ(114, y - 28, 4, '#7a6a55'));
