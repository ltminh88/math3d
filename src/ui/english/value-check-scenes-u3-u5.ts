// Value-check scenes for two units, under their neutral codes. A scene shows one moment big
// and plain, with no words and no mark that says which side it is on.
import { doze, kid, kidLie, kidSit, LOOKS } from './value-check-scene-figures';
import { chips } from './value-check-scene-props-food';
import { bed, sofa, tablet } from './value-check-scene-props-home';
import { door, windowProp } from './value-check-scene-props-places';
import { ball, burst, football, heart, tear, whoosh } from './value-check-scene-props-play';
import { bag, chair, desk } from './value-check-scene-props-school';
import { house } from './value-check-scene-props-street';
import { circ, ell, line, path, rect, room, yard } from './value-check-scene-shapes';

const K = LOOKS;
/** A raised waving hand with its motion strokes. */
const wave = (x: number, y: number): string =>
  path(`M${x - 12} ${y - 8} q-4 -10 2 -16 M${x + 12} ${y - 8} q4 -10 -2 -16`, '#f2b705', 3.4);

export const SCENES_U3_U5: Readonly<Record<string, () => string>> = {
  'u3-a-1': () =>
    yard() +
    house(168, 112, '#f6e7cd', '#38618c', 1.15) +
    kid(56, 138, { ...K[1], b: [26, -86], a: [-18, -38] }) +
    wave(82, 52) +
    bag(118, 128, '#2a9d8f', 0) +
    kid(132, 138, { ...K[3], a: [-24, -80] }),
  'u3-a-2': () =>
    room('#e8f0e2') +
    kid(66, 136, { ...K[0], b: [32, -92], f: [-12, 0], g: [12, -6] }) +
    kid(136, 136, { ...K[4], a: [-32, -92], f: [-12, -6], g: [12, 0] }) +
    burst(101, 40) +
    heart(101, 96, 0.9),
  'u3-a-3': () =>
    room() +
    desk(88, 96, 128) +
    chair(62, 126) +
    kidSit(62, 114, { ...K[2], b: [38, -30] }) +
    chair(124, 126, '#c96a92') +
    kid(178, 138, { ...K[5], s: 0.94, a: [-22, -44] }) +
    bag(186, 140, '#f2b705', 0),
  'u3-b-1': () =>
    room() +
    desk(66, 98, 108) +
    chair(72, 128) +
    kidSit(72, 116, { ...K[3], mouth: 'f', flip: true, a: [14, -36], b: [-14, -36], lean: -6 }) +
    kid(164, 138, { ...K[1], mouth: 'd', a: [-26, -66] }) +
    bag(186, 140, '#2a9d8f'),
  'u3-b-2': () =>
    yard() +
    kid(44, 138, { ...K[4], mouth: 'd', b: [26, -88] }) +
    wave(70, 50) +
    kid(152, 138, {
      ...K[0],
      mouth: 'f',
      flip: true,
      a: [14, -38],
      b: [-14, -38],
      f: [-18, 0],
      g: [14, -8],
    }),
  'u3-b-3': () =>
    room('#dfe6ee') +
    door(118, 142) +
    kid(52, 138, { ...K[2], mouth: 'd', b: [28, -52] }) +
    bag(30, 140, '#d94f70') +
    tear(62, 82),
  'u3-b-4': () =>
    room() +
    desk(40, 100, 76) +
    chair(44, 128) +
    kidSit(44, 116, { ...K[5], mouth: 'd', a: [-14, -24], b: [14, -24] }) +
    kid(122, 138, { ...K[0], s: 0.94, b: [26, -66] }) +
    kid(158, 138, { ...K[1], s: 0.94, a: [-26, -70], b: [20, -60] }) +
    kid(186, 138, { ...K[2], s: 0.9, flip: true, b: [22, -64] }) +
    ball(152, 56, 11, '#2a9d8f'),
  'u3-b-5': () =>
    room('#e8f0e2') +
    kid(72, 136, {
      ...K[3],
      mouth: 'd',
      brows: true,
      flip: true,
      a: [15, -38],
      b: [-15, -38],
      lean: -6,
    }) +
    kid(156, 136, { ...K[4], mouth: 'd', a: [-40, -58], b: [16, -38] }) +
    tear(144, 82) +
    tear(166, 88),
  'u3-b-6': () =>
    yard() +
    house(34, 110, '#f6e7cd', '#38618c', 1.05) +
    kid(88, 138, { ...K[1], mouth: 'd', b: [32, -56], lean: 5 }) +
    kid(172, 138, {
      ...K[5],
      mouth: 'f',
      flip: true,
      a: [-24, -44],
      b: [22, -36],
      f: [-20, -6],
      g: [16, 0],
    }),

  'u5-a-1': () =>
    yard() +
    whoosh(64, 84) +
    kid(122, 134, {
      ...K[0],
      lean: 9,
      a: [-26, -58],
      b: [24, -40],
      f: [-30, -16],
      g: [28, -2],
      s: 1.08,
    }) +
    ell(122, 142, 34, 6, '#5da34c'),
  'u5-a-2': () =>
    yard() +
    path('M52 66 q48 108 96 0', '#c0392b', 4.5) +
    kid(100, 112, { ...K[1], a: [-48, -46], b: [48, -46], f: [-8, -6], g: [10, -10], s: 1.05 }) +
    rect(44, 60, 8, 16, '#7a4a2b', 3) +
    rect(148, 60, 8, 16, '#7a4a2b', 3) +
    ell(100, 140, 30, 6, '#5da34c'),
  'u5-a-3': () =>
    yard() +
    kid(74, 138, {
      ...K[3],
      lean: -6,
      a: [-28, -52],
      b: [22, -64],
      f: [-10, 0],
      g: [38, -34],
      s: 1.08,
    }) +
    burst(122, 100) +
    football(168, 58, 18) +
    path('M126 92 q22 -24 34 -28', '#ffffffcc', 3.4),
  'u5-b-1': () =>
    room('#e3ddf0') +
    ell(100, 132, 88, 14, '#8d7cae') +
    circ(172, 34, 17, '#fff6e0') +
    line(172, 34, 172, 22, '#7a6a55', 3.4) +
    line(172, 34, 182, 38, '#7a6a55', 3.4) +
    kidLie(46, 118, { ...K[2], mouth: 'f', a: [30, -26] }) +
    tablet(86, 94, 1.1, -12),
  'u5-b-2': () =>
    room() +
    sofa(100, 132, 140) +
    kidSit(100, 112, { ...K[4], mouth: 'f', lean: 8, a: [-12, -34], b: [16, -30], s: 1.05 }) +
    tablet(112, 76, 1.15, 6),
  'u5-b-3': () =>
    room('#fdeec9') +
    windowProp(158, 66, false, 0.86) +
    bed(86, 140, 150) +
    kidLie(34, 108, { ...K[5], mouth: 'o', a: [26, 2] }) +
    doze(52, 76),
  'u5-b-4': () =>
    room() +
    sofa(92, 132, 132, '#8d7cae') +
    kidSit(84, 112, { ...K[0], mouth: 'o', a: [-14, -32], b: [18, -28] }) +
    tablet(98, 78, 1.1, 5) +
    chips(162, 122, 1.05) +
    circ(140, 140, 7, '#e56b8c') +
    circ(182, 142, 6, '#f2b705'),
  'u5-b-5': () =>
    room('#e3ddf0') +
    sofa(88, 136, 128) +
    kidSit(88, 116, { ...K[1], mouth: 'o', a: [-16, -28], b: [14, -24], s: 1.05, lean: 13 }) +
    doze(112, 58) +
    football(168, 134, 14),
  'u5-b-6': () =>
    room() +
    sofa(58, 134, 92) +
    kidSit(58, 114, { ...K[3], mouth: 'f', brows: true, a: [15, -38], b: [-15, -38] }) +
    kid(162, 138, { ...K[2], mouth: 'd', a: [-30, -52] }) +
    football(122, 92, 16),
};
