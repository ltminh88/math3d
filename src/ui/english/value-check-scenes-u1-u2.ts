// Value-check scenes for two units, under their neutral codes. A scene shows one moment big
// and plain, with no words and no mark that says which side it is on.
import { kid, kidFloor, LOOKS } from './value-check-scene-figures';
import { ball, blocks, car, heart, tear, teddy } from './value-check-scene-props-play';
import {
  bag,
  book,
  caseBox,
  desk,
  openBook,
  pencil,
  puddle,
  ruler,
  scribble,
} from './value-check-scene-props-school';
import { binProp } from './value-check-scene-props-street';
import { at, circ, ell, line, path, plain, rect, room, yard } from './value-check-scene-shapes';

const K = LOOKS;
/** A cup with pencils standing in it. */
const cup = (x: number, y: number): string =>
  pencil(x - 8, y - 22, -9, '#e4572e') +
  pencil(x + 1, y - 26, 2, '#2a9d8f') +
  pencil(x + 9, y - 21, 11, '#38618c') +
  at(x, y, rect(-13, -14, 26, 26, '#f2b705', 4) + rect(-13, -14, 26, 6, '#c9932b', 3));

export const SCENES_U1_U2: Readonly<Record<string, () => string>> = {
  'u1-a-1': () =>
    room() +
    bag(138, 136, '#d94f70', 0, true) +
    pencil(126, 96, -8) +
    pencil(140, 92, 4, '#2a9d8f') +
    ruler(154, 98, 12) +
    kid(68, 136, { ...K[0], b: [34, -52], a: [-18, -36] }) +
    book(112, 78, '#38618c', -12, 0.9),
  'u1-a-2': () =>
    room() +
    kid(100, 132, { ...K[1], a: [-28, -34], b: [28, -34], s: 1.08 }) +
    desk(100, 108, 150) +
    book(48, 90, '#38618c', 90, 0.95) +
    book(48, 82, '#c0563b', 90, 0.85) +
    caseBox(100, 96) +
    cup(152, 100),
  'u1-a-3': () =>
    room('#e8f0e2') +
    kid(58, 136, { ...K[2], b: [36, -46] }) +
    desk(132, 104, 116) +
    pencil(96, 84, 90) +
    pencil(96, 92, 90, '#e4572e') +
    pencil(150, 84, 90, '#2a9d8f') +
    caseBox(126, 98) +
    pencil(104, 66, 38, '#38618c') +
    circ(168, 88, 10, '#f28bb4') +
    rect(162, 82, 12, 5, '#c96a92', 2),
  'u1-b-1': () =>
    room() +
    kid(100, 128, { ...K[0], mouth: 'f', a: [-26, -58], b: [26, -58] }) +
    book(34, 132, '#38618c', 78, 0.9) +
    book(168, 126, '#c0563b', -64, 0.9) +
    pencil(62, 140, 96) +
    pencil(140, 142, 70, '#e4572e') +
    pencil(24, 112, 120, '#2a9d8f') +
    ruler(178, 144, 100) +
    caseBox(104, 142, '#7a9e7e'),
  'u1-b-2': () =>
    room() +
    kid(52, 130, { ...K[3], mouth: 'o', b: [34, -44], lean: 6 }) +
    desk(126, 108, 128) +
    openBook(126, 92, 1.5) +
    scribble(126, 90, 1.4) +
    pencil(96, 76, 40, '#c0392b'),
  'u1-b-3': () =>
    plain() +
    kid(66, 136, { ...K[4], mouth: 'f', brows: true, a: [24, -54], b: [54, -48] }) +
    pencil(102, 70, 62) +
    pencil(136, 94, 118) +
    path('M114 62 l6 10 l-12 2 l10 8 M126 58 l-4 12 l12 4', '#c0392b', 3.4) +
    pencil(164, 138, 96, '#e4572e'),
  'u1-b-4': () =>
    room() +
    kid(56, 136, { ...K[5], mouth: 'o', b: [32, -78], a: [-14, -60] }) +
    bag(122, 62, '#38618c', 168, true) +
    book(96, 104, '#c0563b', 40, 0.85) +
    book(152, 118, '#2a9d8f', -30, 0.85) +
    pencil(124, 96, 20) +
    pencil(168, 88, 70, '#e4572e') +
    ruler(82, 128, 54) +
    caseBox(140, 144),
  'u1-b-5': () =>
    yard(false) +
    rect(0, 0, 200, 104, '#aebfd0') +
    ell(52, 22, 34, 13, '#8fa3b8') +
    ell(150, 16, 38, 14, '#8fa3b8') +
    [30, 66, 104, 142, 178].map((x) => line(x, 44, x - 6, 62, '#5ea8d3', 3.4)).join('') +
    puddle(118, 130, 62) +
    book(118, 122, '#38618c', 84, 1.15) +
    ell(118, 132, 40, 8, '#7fb8d9') +
    kid(40, 134, { ...K[1], mouth: 'd', b: [24, -40] }),
  'u1-b-6': () =>
    room() +
    binProp(146, 140, 1.15) +
    book(132, 58, '#38618c', -18, 0.9) +
    pencil(158, 52, 16) +
    ruler(166, 66, 34) +
    kid(60, 136, { ...K[2], mouth: 'f', b: [34, -72], lean: 5 }) +
    pencil(104, 52, 64, '#e4572e') +
    path('M92 66 q14 -16 30 -14', '#b9a888', 3),

  'u2-a-1': () =>
    room() +
    kid(58, 136, { ...K[0], b: [30, -48], a: [-16, -38] }) +
    kid(146, 136, { ...K[1], a: [-30, -48], b: [16, -38] }) +
    teddy(102, 96, 1.05) +
    heart(102, 40, 1.1),
  'u2-a-2': () =>
    room('#e8f0e2') +
    ell(100, 136, 86, 12, '#c96a92') +
    blocks(100, 138, 1.05) +
    kidFloor(38, 136, { ...K[2], b: [30, -34] }) +
    kidFloor(164, 136, { ...K[3], a: [-30, -40] }),
  'u2-a-3': () =>
    yard() +
    kid(46, 136, { ...K[4], b: [30, -64], f: [-14, 0], g: [14, -4] }) +
    kid(158, 136, { ...K[5], a: [-30, -58], f: [-14, -4], g: [14, 0] }) +
    ball(102, 52, 17) +
    path('M70 66 q32 -26 64 -4', '#ffffffcc', 3.4),
  'u2-b-1': () =>
    room() +
    kid(56, 136, { ...K[3], mouth: 'f', brows: true, b: [34, -50], lean: -8, f: [-16, 0] }) +
    kid(150, 136, { ...K[1], mouth: 'd', a: [-32, -46], lean: 6 }) +
    teddy(102, 94, 1.05) +
    tear(140, 78) +
    tear(162, 84),
  'u2-b-2': () =>
    room() +
    kid(58, 136, {
      ...K[5],
      mouth: 'f',
      brows: true,
      flip: true,
      a: [18, -34],
      b: [-18, -40],
      lean: -6,
    }) +
    teddy(78, 102, 0.95) +
    car(52, 136, '#c0563b', 0.9) +
    ball(92, 136, 12, '#2a9d8f') +
    blocks(76, 144, 0.8) +
    kid(162, 136, { ...K[2], mouth: 'd', a: [-34, -50], b: [18, -38] }) +
    tear(150, 80) +
    tear(172, 86),
  'u2-b-3': () =>
    room('#e8f0e2') +
    kid(150, 136, {
      ...K[0],
      mouth: 'f',
      flip: true,
      a: [16, -42],
      b: [-14, -40],
      f: [-16, 0],
      g: [12, -6],
    }) +
    teddy(150, 102, 0.9) +
    ball(126, 88, 11) +
    car(172, 92, '#38618c', 0.8) +
    kid(48, 136, { ...K[4], mouth: 'd', b: [28, -50] }) +
    tear(58, 80),
  'u2-b-4': () =>
    room() +
    kid(64, 136, { ...K[3], mouth: 'f', brows: true, b: [40, -52], lean: 7 }) +
    kid(148, 136, {
      ...K[2],
      mouth: 'o',
      lean: 13,
      a: [-24, -62],
      b: [26, -66],
      f: [-6, 0],
      g: [18, 0],
    }) +
    teddy(106, 140, 0.9),
  'u2-b-5': () =>
    room() +
    blocks(146, 140, 0.95) +
    teddy(178, 132, 0.85) +
    car(112, 142, '#c0563b', 0.9) +
    ball(184, 96, 11, '#2a9d8f') +
    kid(96, 136, { ...K[5], mouth: 'f', brows: true, a: [-30, -56], b: [30, -56] }) +
    kid(34, 136, { ...K[1], mouth: 'd', s: 0.92, b: [22, -42] }),
  'u2-b-6': () =>
    room('#e8f0e2') +
    kid(38, 136, { ...K[4], mouth: 'd', a: [-18, -30], b: [18, -30] }) +
    tear(48, 80) +
    kidFloor(158, 140, { ...K[0], flip: true, a: [-26, -26], b: [20, -20] }) +
    blocks(128, 142, 0.85) +
    teddy(182, 140, 0.85) +
    car(96, 144, '#38618c', 0.85),
};
