// Food and drink for the value-check scenes, one big plate or one big thing at a time.
import { at, circ, ell, line, path, poly, rect, spin } from './value-check-scene-shapes';

/** A plate of food; `top` draws whatever sits on it. */
export const plate = (x: number, y: number, top: string, s = 1): string =>
  at(
    x,
    y,
    ell(0, 6, 46, 13, '#d8d2c8') + ell(0, 3, 46, 13, '#fff') + ell(0, 3, 34, 9, '#eef2f5') + top,
    ` scale(${s})`,
  );

export const fish = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    poly('18,0 34,-11 34,11', '#7fa8c9') +
      ell(0, 0, 24, 12, '#9cc3de') +
      path('M-4 -11 q8 -8 14 0', '#7fa8c9', 4) +
      circ(-14, -3, 3, '#2b1c14') +
      path('M-8 -9 q5 9 0 18', '#7fa8c9', 3) +
      path('M4 -8 l6 6 M4 8 l6 -6', '#c7e0ef', 2.6),
    ` scale(${s})`,
  );

export const veg = (x: number, y: number): string =>
  at(
    x,
    y,
    circ(-8, -4, 9, '#4c9455') +
      circ(2, -9, 10, '#5cab64') +
      circ(10, -2, 8, '#4c9455') +
      rect(-2, -2, 6, 10, '#8fce7a', 3) +
      spin(
        38,
        20,
        4,
        poly('15,-6 25,-6 20,16', '#ef7d31') +
          path('M20 -6 q-4 -10 -10 -12 M20 -6 q2 -11 8 -14', '#4c9455', 3.4),
      ),
  );

export const fruitBowl = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    circ(-20, -12, 13, '#e4572e') +
      circ(0, -19, 14, '#f2a03d') +
      circ(21, -12, 13, '#d94f70') +
      circ(-9, -26, 11, '#a3c14a') +
      circ(12, -27, 10, '#f2b705') +
      path('M-9 -36 q2 -7 9 -8 q-1 8 -9 8', '#4c9455', 1, '#5cab64') +
      path('M-44 -6 h88 q-6 26 -30 30 h-28 q-24 -4 -30 -30 z', '#38618c', 1, '#38618c') +
      rect(-16, 24, 32, 6, '#2c4d70', 3),
    ` scale(${s})`,
  );

export const candy = (x: number, y: number, color = '#e56b8c', deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      poly('-10,0 -22,-8 -20,0 -22,8', color) +
        poly('10,0 22,-8 20,0 22,8', color) +
        circ(0, 0, 11, color) +
        path('M-6 -8 q6 8 0 16 M4 -10 q6 10 0 20', '#ffffffcc', 3),
    ),
  );

export const lollipop = (x: number, y: number, color = '#e56b8c', deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      line(0, 8, 0, 44, '#fff', 5) +
        circ(0, -8, 17, color) +
        path('M0 -8 m-11 0 a11 11 0 1 1 11 11 a7 7 0 1 0 -7 -7', '#fff', 4),
    ),
  );

export const soda = (x: number, y: number, color = '#c0392b', s = 1): string =>
  at(
    x,
    y,
    line(6, -30, 16, -52, '#e56b8c', 5) +
      poly('-16,-32 16,-32 12,14 -12,14', color) +
      rect(-17, -36, 34, 7, '#e8e2d4', 3) +
      rect(-14, -16, 28, 9, '#ffffffd9', 3) +
      circ(-6, 4, 3, '#ffffff99') +
      circ(5, -2, 2.4, '#ffffff99') +
      circ(1, 9, 2, '#ffffff99'),
    ` scale(${s})`,
  );

export const canProp = (x: number, y: number, color = '#38618c', s = 1): string =>
  at(
    x,
    y,
    rect(-12, -26, 24, 40, color, 5) +
      ell(0, -26, 12, 4, '#d8d2c8') +
      rect(-12, -12, 24, 10, '#ffffffd9') +
      circ(0, 6, 5, '#ffffff88'),
    ` scale(${s})`,
  );

export const chips = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    poly('-18,-24 18,-24 22,16 -22,16', '#f2b705') +
      rect(-19, -28, 38, 7, '#c9932b', 2) +
      rect(-21, 13, 42, 7, '#c9932b', 2) +
      circ(0, -4, 13, '#e4572e') +
      ell(-5, -5, 8, 5, '#f6d07a') +
      ell(6, 1, 8, 5, '#f0c35c'),
    ` scale(${s})`,
  );

export const cake = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    ell(0, 16, 42, 8, '#d8d2c8') +
      rect(-34, -8, 68, 24, '#f6c9d4', 5) +
      rect(-34, 2, 68, 7, '#e56b8c') +
      path(
        'M-34 -8 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0 q4 7 8 0 l0 -6 h-68 z',
        '#fff',
        1,
        '#fff',
      ) +
      [-20, 0, 20]
        .map((dx) => circ(dx, -18, 6, '#c0392b') + path(`M${dx} -23 q4 -6 9 -6`, '#4c9455', 2.6))
        .join(''),
    ` scale(${s})`,
  );

export const glass = (x: number, y: number): string =>
  at(
    x,
    y,
    poly('-11,-20 11,-20 8,14 -8,14', '#cfe8f2') +
      poly('-10,-10 10,-10 8,13 -8,13', '#7fc0e8') +
      line(-11, -20, 11, -20, '#9db8c9', 3),
  );
