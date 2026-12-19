// Play things for the value-check scenes: balls, blocks, toys and the little motion and
// feeling marks that say how a scene is going.
import { at, circ, ell, line, path, poly, rect, spin } from './value-check-scene-shapes';

export const ball = (x: number, y: number, r = 15, color = '#e4572e'): string =>
  circ(x, y, r, color) +
  path(`M${x - r} ${y} a${r} ${r} 0 0 0 ${r * 2} 0`, '#fff', 3.5) +
  path(`M${x} ${y - r} q${r * 0.7} ${r} 0 ${r * 2}`, '#fff', 3.5) +
  circ(x - r * 0.35, y - r * 0.4, r * 0.22, '#ffffff88');

/** A football, white with dark patches. */
export const football = (x: number, y: number, r = 15): string =>
  circ(x, y, r, '#fdfdfd') +
  circ(x, y, r, 'none') +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#b9b2a6" stroke-width="2"/>` +
  poly(
    [0, 72, 144, 216, 288]
      .map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        return `${x + Math.cos(rad) * r * 0.42},${y + Math.sin(rad) * r * 0.42}`;
      })
      .join(' '),
    '#33302e',
  ) +
  [36, 108, 180, 252, 324]
    .map((deg) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return circ(x + Math.cos(rad) * r * 0.88, y + Math.sin(rad) * r * 0.88, r * 0.24, '#33302e');
    })
    .join('');

export const block = (x: number, y: number, color: string, s = 1, deg = 0): string =>
  at(
    x,
    y,
    spin(
      deg,
      0,
      0,
      rect(-13, -13, 26, 26, color, 3) +
        poly('-13,-13 -6,-20 20,-20 13,-13', '#ffffff55') +
        circ(0, 0, 7, '#ffffffcc'),
    ),
    ` scale(${s})`,
  );

/** A little tower of blocks standing on (x, y). */
export const blocks = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    block(-15, -13, '#e4572e') +
      block(15, -13, '#2a9d8f') +
      block(0, -40, '#f2b705') +
      poly('-14,-53 14,-53 0,-72', '#38618c'),
    ` scale(${s})`,
  );

export const car = (x: number, y: number, color = '#38618c', s = 1): string =>
  at(
    x,
    y,
    rect(-26, -14, 52, 14, color, 6) +
      path('M-16 -14 l6 -12 h20 l8 12 z', color, 1, color) +
      rect(-8, -24, 9, 9, '#bfe3f2', 2) +
      rect(3, -24, 9, 9, '#bfe3f2', 2) +
      circ(-15, 1, 8, '#33302e') +
      circ(16, 1, 8, '#33302e') +
      circ(-15, 1, 3.5, '#cfc8bd') +
      circ(16, 1, 3.5, '#cfc8bd'),
    ` scale(${s})`,
  );

export const teddy = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    circ(-11, -34, 7, '#a9713f') +
      circ(11, -34, 7, '#a9713f') +
      ell(0, -10, 14, 16, '#b97f4a') +
      ell(0, -8, 8, 10, '#e8c39a') +
      line(-10, -18, -22, -8, '#a9713f', 9) +
      line(10, -18, 22, -8, '#a9713f', 9) +
      ell(-11, 4, 8, 6, '#a9713f') +
      ell(11, 4, 8, 6, '#a9713f') +
      circ(0, -30, 13, '#b97f4a') +
      ell(0, -25, 7, 5.5, '#e8c39a') +
      circ(-5, -32, 2, '#2b1c14') +
      circ(5, -32, 2, '#2b1c14') +
      ell(0, -27, 3, 2.2, '#5e3a1e'),
    ` scale(${s})`,
  );

export const kite = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    poly('0,-24 18,0 0,28 -18,0', '#e4572e') +
      poly('0,-24 18,0 0,0', '#f2b705') +
      poly('0,28 -18,0 0,0', '#2a9d8f') +
      line(0, -24, 0, 28, '#fff6e0', 2.5) +
      path('M0 28 q-14 12 -4 24 q9 11 -2 22', '#7a6a55', 2.5) +
      poly('-10,44 2,40 -2,52', '#d94f70') +
      poly('-8,66 4,62 0,74', '#38618c'),
    ` scale(${s})`,
  );

/** Motion strokes trailing to the left of (x, y). */
export const whoosh = (x: number, y: number, color = '#9db8c9'): string =>
  [-16, 0, 16].map((dy) => line(x - 26 - Math.abs(dy), y + dy, x, y + dy, color, 4)).join('');

export const heart = (x: number, y: number, s = 1, color = '#e56b8c'): string =>
  at(x, y, path('M0 8 C-16 -4 -10 -16 0 -8 C10 -16 16 -4 0 8 z', color, 1, color), ` scale(${s})`);

/** A tear under an eye. */
export const tear = (x: number, y: number): string =>
  path(`M${x} ${y} q5 8 0 12 q-5 -4 0 -12`, '#5ea8d3', 1, '#7fc0e8');

/** A four-point sparkle. */
export const sparkle = (x: number, y: number, s = 1): string =>
  at(
    x,
    y,
    path('M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 z', '#f2b705', 1, '#ffd23f'),
    ` scale(${s})`,
  );

/** Short strokes bursting out of (x, y), for a tap, a kick or a landing. */
export const burst = (x: number, y: number, color = '#f2b705'): string =>
  [0, 60, 120, 180, 240, 300]
    .map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return line(
        x + Math.cos(rad) * 8,
        y + Math.sin(rad) * 8,
        x + Math.cos(rad) * 16,
        y + Math.sin(rad) * 16,
        color,
        3.4,
      );
    })
    .join('');
