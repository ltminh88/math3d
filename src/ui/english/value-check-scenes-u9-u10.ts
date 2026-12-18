// Value-check scenes for two units, under their neutral codes. A scene shows one moment big
// and plain, with no words and no mark that says which side it is on.
import { kid, LOOKS } from './value-check-scene-figures';
import {
  cake,
  candy,
  canProp,
  chips,
  fish,
  fruitBowl,
  glass,
  lollipop,
  plate,
  soda,
  veg,
} from './value-check-scene-props-food';
import { hanger, shirtProp, sock, wardrobe } from './value-check-scene-props-home';
import { sparkle } from './value-check-scene-props-play';
import { desk, puddle } from './value-check-scene-props-school';
import { at, circ, ell, path, plain, rect, room, yard } from './value-check-scene-shapes';

const K = LOOKS;
/** A neat stack of folded clothes standing on (x, y). */
const folded = (x: number, y: number): string =>
  at(
    x,
    y,
    ['#5b8dc9', '#e56b8c', '#7fc46a', '#f2b705']
      .map(
        (color, i) =>
          rect(-26, -13 - i * 13, 52, 13, color, 6) +
          path(`M-26 ${-7 - i * 13} h52`, '#00000022', 3),
      )
      .join(''),
  );
/** Wavy lines rising off a pile. */
const waft = (x: number, y: number): string =>
  [-18, 0, 18]
    .map((dx) => path(`M${x + dx} ${y} q-7 -10 0 -18 q7 -8 0 -16`, '#8a9a5b', 3.4))
    .join('');

export const SCENES_U9_U10: Readonly<Record<string, () => string>> = {
  'u9-a-1': () =>
    room('#e8f0e2') +
    desk(132, 110, 116) +
    folded(150, 104) +
    kid(62, 138, { ...K[1], b: [36, -52], s: 1.05 }) +
    at(106, 78, rect(-24, -8, 48, 15, '#d94f70', 7) + path('M-24 0 h48', '#00000022', 3)),
  'u9-a-2': () =>
    plain('#e6f2fb', '#c9e2f2') +
    rect(138, 18, 46, 92, '#a8dcf2', 20) +
    rect(144, 24, 34, 80, '#d8effa', 16) +
    kid(82, 142, { ...K[0], shirt: '#5b8dc9', a: [-34, -62], b: [34, -62], s: 1.18 }) +
    sparkle(30, 52) +
    sparkle(128, 40, 0.85) +
    sparkle(36, 104, 0.8) +
    sparkle(122, 112, 0.95),
  'u9-a-3': () =>
    room() +
    wardrobe(142, 144) +
    hanger(118, 62) +
    shirtProp(118, 88, '#e56b8c', 0, 0.92) +
    hanger(162, 62) +
    shirtProp(162, 88, '#7fc46a', 0, 0.92) +
    kid(56, 140, { ...K[2], b: [38, -70], s: 1.05 }) +
    shirtProp(102, 74, '#f2b705', -6, 0.92),
  'u9-b-1': () =>
    yard(false) +
    puddle(100, 138, 66) +
    ell(100, 140, 52, 9, '#8a6b45') +
    kid(100, 140, { ...K[3], shirt: '#5b8dc9', mouth: 'o', a: [-30, -52], b: [30, -52], s: 1.15 }) +
    ell(92, 96, 9, 7, '#77582f') +
    ell(110, 112, 10, 7, '#6b4e28') +
    circ(108, 82, 5, '#8a6b45') +
    circ(86, 120, 6, '#77582f') +
    circ(64, 128, 5, '#6b4e28') +
    circ(140, 124, 6, '#77582f'),
  'u9-b-2': () =>
    room() +
    kid(100, 128, { ...K[4], mouth: 'f', a: [-26, -58], b: [26, -58] }) +
    shirtProp(38, 132, '#5b8dc9', 72, 0.95, true) +
    shirtProp(166, 126, '#e56b8c', -58, 0.95) +
    shirtProp(96, 144, '#f2b705', 96, 0.9) +
    sock(66, 118, '#7fc46a', 60) +
    sock(140, 146, '#e56b8c', -40) +
    sock(188, 104, '#5b8dc9', 110),
  'u9-b-3': () =>
    room('#e3ddf0') +
    ell(100, 140, 62, 12, '#b9a888') +
    sock(66, 128, '#e56b8c', 70) +
    sock(96, 118, '#5b8dc9', -30) +
    sock(128, 130, '#f2b705', 100) +
    sock(82, 142, '#7fc46a', 10) +
    sock(118, 144, '#d94f70', 60) +
    sock(100, 102, '#8d7cae', -70) +
    waft(100, 84) +
    kid(178, 138, { ...K[5], mouth: 'd', s: 0.94, b: [6, -60] }),
  'u9-b-4': () =>
    yard(false) +
    rect(0, 0, 200, 104, '#aebfd0') +
    ell(60, 20, 36, 13, '#8fa3b8') +
    ell(156, 14, 34, 12, '#8fa3b8') +
    puddle(100, 128, 74) +
    shirtProp(100, 112, '#5b8dc9', 8, 1.5, true) +
    ell(100, 138, 58, 8, '#7fb8d9'),
  'u9-b-5': () =>
    room() +
    wardrobe(178, 144, false) +
    shirtProp(70, 132, '#5b8dc9', 24, 1.15, true) +
    shirtProp(104, 126, '#e56b8c', -36, 1.1) +
    shirtProp(84, 104, '#f2b705', 64, 1.05, true) +
    shirtProp(48, 112, '#7fc46a', -80, 1) +
    sock(128, 142, '#d94f70', 50) +
    sock(34, 144, '#5b8dc9', -20) +
    waft(80, 76),
  'u9-b-6': () =>
    room('#f0e2cc') +
    [0, 1, 2, 3, 4].map((i) => ell(28 + i * 26, 142 - (i % 2) * 10, 10, 5, '#77582f')).join('') +
    shirtProp(150, 128, '#5b8dc9', 70, 1.1, true) +
    sock(112, 140, '#e56b8c', 40) +
    kid(66, 132, { ...K[0], mouth: 'o', s: 1.02, f: [-16, 0], g: [18, -10] }) +
    ell(60, 100, 8, 6, '#77582f') +
    ell(76, 116, 9, 6, '#6b4e28'),

  'u10-a-1': () =>
    room('#fdf3d8') +
    kid(100, 112, { ...K[1], a: [-30, -34], b: [30, -34] }) +
    desk(100, 112, 160) +
    plate(100, 104, fish(-8, -8, 1.05) + veg(28, -6), 1.25) +
    sparkle(34, 60, 0.9) +
    sparkle(170, 54, 0.8),
  'u10-a-2': () =>
    plain('#e8f6e2', '#cde8bf') +
    desk(96, 120, 150) +
    fruitBowl(88, 108, 1.35) +
    kid(172, 142, { ...K[2], s: 1, a: [-28, -58] }) +
    circ(138, 82, 11, '#e4572e') +
    path('M138 72 q2 -8 9 -9 q-1 9 -9 9', '#4c9455', 1, '#5cab64'),
  'u10-a-3': () =>
    room('#fdf3d8') +
    kid(58, 138, { ...K[4], b: [30, -44], s: 1.05 }) +
    desk(134, 114, 124) +
    plate(118, 106, fish(-6, -6, 0.9) + veg(24, -4), 1.05) +
    glass(182, 100) +
    circ(162, 122, 10, '#f2a03d') +
    circ(146, 126, 8, '#a3c14a'),
  'u10-b-1': () =>
    room('#fdf3d8') +
    kid(100, 112, { ...K[3], mouth: 'o', a: [-30, -34], b: [30, -34] }) +
    desk(100, 112, 160) +
    plate(
      84,
      106,
      candy(-16, -8, '#e56b8c', 20) + candy(12, -10, '#f2b705', -24) + candy(0, 2, '#8d7cae', 60),
      1.1,
    ) +
    soda(168, 104, '#c0392b', 1.1),
  'u10-b-2': () =>
    plain('#fde8f0', '#f6c9d4') +
    ell(100, 140, 74, 12, '#e8a8bd') +
    candy(52, 128, '#e56b8c', 24) +
    candy(96, 134, '#f2b705', -18) +
    candy(142, 128, '#8d7cae', 50) +
    candy(72, 104, '#5b8dc9', -44) +
    candy(120, 100, '#e4572e', 12) +
    candy(100, 76, '#d94f70', 70) +
    lollipop(168, 92, '#e56b8c', 18) +
    lollipop(30, 96, '#2a9d8f', -16),
  'u10-b-3': () =>
    plain('#fdf3d8') +
    desk(100, 124, 160) +
    chips(70, 108, 1.5) +
    soda(142, 112, '#33302e', 1.35) +
    ell(108, 138, 12, 6, '#f6d07a') +
    ell(128, 144, 11, 5, '#f0c35c'),
  'u10-b-4': () =>
    plain('#fde8f0', '#f6c9d4') +
    kid(170, 142, { ...K[5], mouth: 'o', s: 0.98, a: [-28, -50] }) +
    desk(84, 122, 140) +
    cake(84, 104, 1.5),
  'u10-b-5': () =>
    plain('#fde8f0', '#f6c9d4') +
    lollipop(40, 84, '#e56b8c', -14) +
    lollipop(82, 66, '#f2b705', 6) +
    lollipop(124, 80, '#2a9d8f', -6) +
    lollipop(166, 68, '#8d7cae', 14) +
    lollipop(102, 108, '#e4572e', 0) +
    candy(52, 142, '#5b8dc9', 30) +
    candy(156, 142, '#d94f70', -30),
  'u10-b-6': () =>
    plain('#e6f2fb', '#c9e2f2') +
    kid(176, 144, { ...K[0], mouth: 'o', a: [-30, -56] }) +
    desk(82, 126, 150) +
    canProp(24, 108, '#c0392b', 1.25) +
    canProp(58, 108, '#38618c', 1.25) +
    soda(94, 112, '#e4572e', 1.2) +
    canProp(128, 108, '#2a9d8f', 1.25) +
    soda(150, 86, '#8d7cae', 0.95),
};
