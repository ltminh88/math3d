// Windows, doors and picnic things for the value-check scenes; the window carries its own
// sun and grass so inside and outside never look alike.
import { at, circ, ell, line, path, poly, rect, sun } from './value-check-scene-shapes';

/** A big window with the day outside it; `shut` draws the curtains across. */
export const windowProp = (x: number, y: number, shut = false, s = 1): string =>
  at(
    x,
    y,
    rect(-44, -52, 88, 96, '#fff6e0', 5) +
      rect(-37, -45, 74, 82, '#a8dcf2') +
      sun(16, -24, 14) +
      ell(-16, -30, 17, 7, '#fff') +
      rect(-37, 18, 74, 19, '#7fc46a') +
      circ(-24, 8, 13, '#5cab64') +
      rect(-27, 14, 6, 14, '#8a5c32') +
      line(0, -45, 0, 37, '#fff6e0', 6) +
      line(-37, -4, 37, -4, '#fff6e0', 6) +
      (shut
        ? rect(-44, -56, 88, 8, '#8a5c32', 4) +
          path('M-44 -50 h42 v92 q-10 -7 -21 0 q-11 7 -21 0 z', '#7d6b9e', 1, '#7d6b9e') +
          path('M44 -50 h-42 v92 q10 -7 21 0 q11 7 21 0 z', '#8d7cae', 1, '#8d7cae') +
          [-34, -22, -10, 12, 24, 36].map((dx) => line(dx, -48, dx, 38, '#00000026', 4)).join('') +
          rect(-3, -50, 6, 92, '#ffe066')
        : path('M-44 -52 h14 v44 q-14 4 -14 -8 z', '#e56b8c', 1, '#e56b8c') +
          path('M44 -52 h-14 v44 q14 4 14 -8 z', '#e56b8c', 1, '#e56b8c')),
    ` scale(${s})`,
  );

export const door = (x: number, y: number, open = false): string =>
  at(
    x,
    y,
    rect(-26, -104, 52, 104, '#7a4f27', 4) +
      (open
        ? rect(-21, -99, 42, 99, '#a8dcf2') +
          sun(6, -78, 11) +
          rect(-21, -22, 42, 22, '#7fc46a') +
          poly('-21,-99 -44,-90 -44,-4 -21,0', '#a9713f') +
          circ(-38, -48, 3.4, '#f2b705')
        : rect(-20, -98, 40, 92, '#a9713f', 4) +
          rect(-13, -90, 26, 34, '#96622f', 4) +
          rect(-13, -48, 26, 34, '#96622f', 4) +
          circ(14, -50, 4, '#f2b705')),
  );

export const blanket = (x: number, y: number): string =>
  at(
    x,
    y,
    poly('-58,10 -44,-8 48,-8 62,10', '#e56b8c') +
      [-36, -12, 12, 36].map((dx) => line(dx - 4, -8, dx + 4, 10, '#fff6e0', 5)).join('') +
      line(-52, 1, 56, 1, '#fff6e0', 5),
  );

export const basket = (x: number, y: number): string =>
  at(
    x,
    y,
    path('M-16 -14 q16 -20 32 0', '#8a5c32', 5) +
      poly('-22,-14 22,-14 17,12 -17,12', '#c9932b') +
      rect(-23, -18, 46, 8, '#a87c3f', 4) +
      [-12, 0, 12].map((dx) => line(dx, -10, dx * 0.8, 11, '#a87c3f', 3.4)).join(''),
  );
