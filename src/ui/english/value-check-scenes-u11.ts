// Value-check scenes for one unit, under their neutral codes. Inside and outside are drawn
// as unlike as they can be — a big bright window or door against a dim room — because at
// board size that contrast is what a child reads first.
import { doze, kid, kidFloor, kidLie, kidSit, LOOKS } from './value-check-scene-figures';
import { fruitBowl } from './value-check-scene-props-food';
import { bed, sofa, tablet } from './value-check-scene-props-home';
import { basket, blanket, door, windowProp } from './value-check-scene-props-places';
import { ball, football, heart, kite } from './value-check-scene-props-play';
import { tree } from './value-check-scene-props-street';
import { ell, line, path, rect, room, sun, yard } from './value-check-scene-shapes';

const K = LOOKS;

export const SCENES_U11: Readonly<Record<string, () => string>> = {
  'u11-a-1': () =>
    yard(false) +
    sun(34, 30, 19) +
    tree(182, 122, 1.05) +
    kid(86, 142, {
      ...K[1],
      hat: '#f2b705',
      lean: 7,
      a: [-28, -56],
      b: [26, -44],
      f: [-24, -8],
      g: [22, 0],
      s: 1.12,
    }) +
    ball(146, 128, 16, '#d94f70'),
  'u11-a-2': () =>
    yard(false) +
    sun(176, 28, 18) +
    tree(24, 120, 1.1) +
    blanket(104, 134) +
    basket(104, 122) +
    kidFloor(56, 138, { ...K[2], hat: '#e56b8c', b: [28, -40] }) +
    kidFloor(156, 138, { ...K[3], a: [-28, -44] }) +
    fruitBowl(104, 146, 0.62) +
    heart(104, 66, 0.9),
  'u11-a-3': () =>
    yard(false) +
    sun(28, 28, 18) +
    kite(152, 46, 1.1) +
    path('M146 74 q-30 26 -58 30', '#7a6a55', 2.6) +
    kid(72, 142, {
      ...K[4],
      hat: '#2a9d8f',
      b: [30, -72],
      a: [-22, -48],
      f: [-18, 0],
      g: [18, -8],
      s: 1.1,
      lean: -5,
    }),

  'u11-b-1': () =>
    room('#cbbfd8', '#9a86ad') +
    windowProp(152, 72, false, 1.05) +
    sofa(56, 136, 104, '#6d5a86') +
    kidSit(56, 116, { ...K[0], mouth: 'f', a: [-12, -32], b: [16, -28], s: 1.05 }) +
    tablet(70, 80, 1.15, 6),
  'u11-b-2': () =>
    room('#8d84a8', '#6d6488') +
    windowProp(104, 70, true, 1.15) +
    path('M20 20 l14 8 M14 44 l16 2 M188 18 l-14 10 M192 46 l-16 2', '#ffe066', 5) +
    sofa(100, 144, 120, '#5e5478') +
    kidSit(100, 126, { ...K[5], mouth: 'f', a: [-12, -30], b: [16, -26], s: 0.98 }) +
    tablet(114, 92, 1.05, 6),
  'u11-b-3': () =>
    room('#cbbfd8', '#9a86ad') +
    windowProp(166, 64, false, 0.95) +
    bed(82, 142, 150) +
    kidLie(32, 110, { ...K[2], mouth: 'f', a: [30, -24] }) +
    tablet(80, 82, 1.1, -10) +
    doze(28, 66),
  'u11-b-4': () =>
    room('#5e5478', '#4a4266') +
    windowProp(150, 70, false, 1.1) +
    ell(58, 140, 54, 10, '#4a4266') +
    kidFloor(56, 140, { ...K[3], mouth: 'f', a: [-10, -36], b: [18, -32], s: 1.08 }) +
    tablet(70, 102, 1.2, 4),
  'u11-b-5': () =>
    room('#cbbfd8', '#9a86ad') +
    door(168, 144, true) +
    sofa(64, 136, 116, '#6d5a86') +
    kidSit(64, 116, { ...K[1], mouth: 'f', lean: 7, a: [-12, -32], b: [16, -28], s: 1.05 }) +
    tablet(78, 80, 1.15, 6) +
    football(132, 140, 11),
  'u11-b-6': () =>
    room('#cbbfd8', '#9a86ad') +
    rect(128, 0, 72, 150, '#a8dcf2') +
    sun(178, 28, 16) +
    rect(128, 108, 72, 42, '#7fc46a') +
    rect(120, 38, 9, 108, '#7a4f27') +
    path('M120 38 L92 48 L92 146 L120 146 z', '#a9713f', 1, '#a9713f') +
    kid(172, 144, { ...K[4], s: 0.96, a: [-30, -54] }) +
    football(146, 132, 12) +
    line(128, 0, 128, 150, '#7a4f27', 5) +
    kid(58, 142, {
      ...K[0],
      mouth: 'f',
      brows: true,
      a: [15, -38],
      b: [-15, -38],
      s: 1.1,
      lean: -5,
    }),
};
