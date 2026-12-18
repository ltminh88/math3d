// Home things for the value-check scenes: furniture, clothes and the window and door that
// show the day outside.
import { at, circ, ell, line, path, poly, rect, spin } from './value-check-scene-shapes';

export const sofa = (x: number, y: number, w = 104, color = '#7a9e7e'): string =>
  at(
    x,
    y,
    rect(-w / 2, -52, w, 40, color, 14) +
      rect(-w / 2 + 8, -46, w / 2 - 12, 30, '#ffffff2e', 10) +
      rect(4, -46, w / 2 - 12, 30, '#ffffff2e', 10) +
      rect(-w / 2 - 6, -34, 18, 36, color, 9) +
      rect(w / 2 - 12, -34, 18, 36, color, 9) +
      rect(-w / 2 + 6, -18, w - 12, 18, '#00000018', 8) +
      line(-w / 2 + 10, 0, -w / 2 + 10, 8, '#5e4a32', 6) +
      line(w / 2 - 10, 0, w / 2 - 10, 8, '#5e4a32', 6),
  );

/** A glowing tablet or phone in somebody's hands. */
export const tablet = (x: number, y: number, s = 1, deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      rect(-17, -12, 34, 24, '#33302e', 4) +
        rect(-13, -8, 26, 16, '#8fd8f2', 2) +
        poly('-3,-5 7,0 -3,5', '#fff') +
        circ(15, 0, 1.6, '#cfc8bd'),
    ),
    ` scale(${s})`,
  );

export const bed = (x: number, y: number, w = 130): string =>
  at(
    x,
    y,
    rect(-w / 2, -54, 10, 62, '#8a5c32', 4) +
      rect(w / 2 - 10, -34, 10, 42, '#8a5c32', 4) +
      rect(-w / 2, -16, w, 16, '#a9713f', 5) +
      rect(-w / 2 + 4, -26, w - 8, 14, '#fdf6e8', 7) +
      rect(-w / 2 + 8, -36, 34, 14, '#fff', 7) +
      rect(-6, -27, w / 2, 18, '#5b8dc9', 8) +
      path(`M-6 -18 q${w / 6} 7 ${w / 3} 0`, '#3d6ca3', 3),
  );

export const shirtProp = (
  x: number,
  y: number,
  color = '#5b8dc9',
  deg = 0,
  s = 1,
  spots = false,
): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      path(
        'M-9 -18 L-24 -10 L-17 2 L-11 -2 L-11 20 L11 20 L11 -2 L17 2 L24 -10 L9 -18 Q0 -11 -9 -18 z',
        color,
        1,
        color,
      ) +
        path('M-9 -18 Q0 -11 9 -18', '#00000033', 3) +
        (spots
          ? ell(-5, 4, 7, 5, '#8a6b45') +
            ell(6, 13, 8, 5, '#77582f') +
            circ(7, -4, 4, '#8a6b45') +
            circ(-14, 12, 3.4, '#77582f') +
            ell(0, 19, 9, 3.4, '#6b4e28')
          : circ(0, 4, 6, '#ffffffcc')),
    ),
    ` scale(${s})`,
  );

export const sock = (x: number, y: number, color = '#e56b8c', deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      path('M-6 -14 h12 v14 q10 2 10 8 q0 7 -9 7 h-7 q-6 0 -6 -7 z', color, 1, color) +
        rect(-6, -14, 12, 5, '#fff6e0', 2),
    ),
  );

export const wardrobe = (x: number, y: number, open = true): string =>
  at(
    x,
    y,
    rect(-40, -104, 80, 104, '#a9713f', 5) +
      rect(-34, -98, 68, 92, '#7a4f27', 4) +
      line(-34, -88, 34, -88, '#d8c9ae', 4) +
      (open
        ? ''
        : rect(-34, -98, 33, 92, '#b97f4a', 4) +
          rect(1, -98, 33, 92, '#b97f4a', 4) +
          circ(-5, -52, 3.4, '#f2b705') +
          circ(6, -52, 3.4, '#f2b705')),
  );

export const hanger = (x: number, y: number): string =>
  path(`M${x} ${y} q6 -8 0 -10 M${x} ${y} l-14 9 h28 z`, '#d8c9ae', 2.6);
