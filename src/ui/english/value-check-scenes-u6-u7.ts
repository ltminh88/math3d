// Value-check scenes for two units, under their neutral codes. The street scenes draw the
// bin, the tree and the houses oversized, because at board size they are what makes the
// moment read.
import { kid, kidFloor, kidSit, LOOKS } from './value-check-scene-figures';
import { sofa, tablet } from './value-check-scene-props-home';
import { windowProp } from './value-check-scene-props-places';
import {
  ball,
  block,
  blocks,
  burst,
  football,
  heart,
  tear,
  whoosh,
} from './value-check-scene-props-play';
import {
  binProp,
  broom,
  drops,
  fence,
  house,
  litter,
  tree,
  waterCan,
} from './value-check-scene-props-street';
import { ell, path, room, street, yard } from './value-check-scene-shapes';

const K = LOOKS;
/** Two houses behind a street scene. */
const houses = (): string =>
  house(38, 104, '#f2d5a0', '#c0563b', 1.1) + house(168, 104, '#d9e6f2', '#38618c', 1.1);

export const SCENES_U6_U7: Readonly<Record<string, () => string>> = {
  'u6-a-1': () =>
    room('#e8f0e2') +
    ell(100, 138, 90, 12, '#7fb8d9') +
    kid(104, 134, { ...K[2], s: 0.92, a: [-22, -40], b: [30, -62] }) +
    block(142, 64, '#d94f70', 0.8, 12) +
    blocks(96, 144, 1.02) +
    kidFloor(30, 140, { ...K[0], b: [30, -36] }) +
    kidFloor(172, 140, { ...K[1], a: [-30, -42] }),
  'u6-a-2': () =>
    yard() +
    whoosh(36, 92) +
    kid(66, 138, { ...K[3], lean: 9, b: [36, -56], a: [-22, -44], f: [-26, -12], g: [24, 0] }) +
    kid(128, 138, { ...K[4], lean: 9, a: [-24, -56], b: [22, -40], f: [-24, 0], g: [26, -14] }) +
    kid(184, 138, { ...K[5], s: 0.92, lean: 8, f: [-22, -10], g: [18, 0] }),
  'u6-a-3': () =>
    yard() +
    kid(44, 138, { ...K[1], b: [30, -60], f: [-14, 0], g: [16, -8] }) +
    kid(104, 138, { ...K[0], a: [-26, -70], b: [26, -70], f: [-10, -6], g: [12, -6] }) +
    kid(168, 138, { ...K[2], a: [-30, -58], f: [-16, -6], g: [14, 0] }) +
    football(104, 44, 17) +
    heart(160, 34, 0.85),
  'u6-b-1': () =>
    room() +
    blocks(40, 144, 1) +
    kid(92, 140, { ...K[5], mouth: 'f', brows: true, b: [40, -64] }) +
    kid(142, 138, { ...K[1], mouth: 'd', a: [-20, -40] }) +
    kid(182, 138, { ...K[2], mouth: 'd', s: 0.92 }),
  'u6-b-2': () =>
    room('#e8f0e2') +
    blocks(128, 144, 1.12) +
    block(92, 136, '#38618c') +
    kidFloor(178, 142, { ...K[3], mouth: 'f', a: [-32, -34], b: [18, -26], s: 0.96 }) +
    kid(34, 138, { ...K[4], mouth: 'd', b: [22, -42] }) +
    kid(74, 138, { ...K[0], mouth: 'd', s: 0.92 }),
  'u6-b-3': () =>
    yard() +
    kid(100, 138, { ...K[2], mouth: 'd', a: [-18, -30], b: [18, -30] }) +
    tear(110, 82) +
    ball(100, 144, 9, '#8fa3b8') +
    kid(28, 138, { ...K[0], s: 0.92, flip: true, f: [-18, -6], g: [14, 0] }) +
    kid(176, 138, { ...K[1], s: 0.92, f: [-14, 0], g: [18, -6] }),
  'u6-b-4': () =>
    yard() +
    kid(34, 96, { ...K[4], mouth: 'd', s: 0.84, b: [24, -50] }) +
    kid(172, 96, { ...K[5], mouth: 'd', s: 0.84, a: [-24, -50] }) +
    fence(112) +
    kid(100, 146, { ...K[3], mouth: 'f', a: [15, -38], b: [-15, -38] }) +
    ball(146, 140, 12),
  'u6-b-5': () =>
    room('#e3ddf0') +
    windowProp(150, 72, false, 0.95) +
    kid(132, 112, { ...K[0], s: 0.62, b: [28, -60] }) +
    kid(172, 112, { ...K[1], s: 0.62, a: [-28, -56] }) +
    football(152, 66, 9) +
    sofa(52, 136, 96, '#8d7cae') +
    kidSit(52, 116, { ...K[2], mouth: 'f', a: [-12, -32], b: [16, -28] }) +
    tablet(66, 82, 1.05, 6),
  'u6-b-6': () =>
    room() +
    blocks(52, 142, 1) +
    kid(104, 138, { ...K[5], mouth: 'f', brows: true, b: [40, -54], lean: 7 }) +
    kid(178, 138, {
      ...K[4],
      mouth: 'o',
      s: 0.94,
      lean: 14,
      a: [-22, -64],
      b: [20, -68],
      f: [-4, 0],
      g: [16, 0],
    }),

  'u7-a-1': () =>
    street() +
    houses() +
    binProp(146, 144, 1.3) +
    kid(72, 142, { ...K[0], b: [40, -74], s: 1.05 }) +
    litter(122, 58, 1, 18),
  'u7-a-2': () =>
    street() +
    house(30, 104, '#f2d5a0', '#c0563b', 1.05) +
    tree(158, 128, 1.25) +
    kid(76, 142, { ...K[1], b: [34, -50], s: 1.05 }) +
    waterCan(118, 96, 22) +
    drops(148, 92),
  'u7-a-3': () =>
    street() +
    houses() +
    kid(84, 142, { ...K[2], a: [-6, -58], b: [30, -40], lean: 6, s: 1.05 }) +
    broom(128, 136, 28) +
    ell(164, 140, 26, 10, '#c9932b') +
    litter(154, 136, 3) +
    litter(172, 140, 1, 80),
  'u7-b-1': () =>
    street() +
    houses() +
    kid(86, 142, { ...K[3], mouth: 'f', b: [36, -78], lean: 5, s: 1.05 }) +
    litter(138, 78, 2, 40) +
    path('M118 66 q12 -8 22 -2', '#ffffffcc', 3.2) +
    litter(52, 140, 1, 84) +
    litter(168, 138, 3) +
    litter(120, 146, 3, 20),
  'u7-b-2': () =>
    street() +
    houses() +
    binProp(86, 128, 1.25, 96) +
    litter(150, 132, 1, 70) +
    litter(172, 142, 2, 100) +
    litter(132, 146, 3) +
    litter(188, 128, 3, 30) +
    litter(112, 136, 2, 60),
  'u7-b-3': () =>
    street() +
    house(178, 104, '#d9e6f2', '#38618c', 1.05) +
    tree(76, 130, 1.3) +
    litter(38, 138, 1, 80) +
    litter(66, 146, 3) +
    litter(96, 140, 2, 96) +
    litter(118, 148, 3, 24) +
    litter(52, 126, 2, 40) +
    litter(104, 126, 1, 20),
  'u7-b-4': () =>
    street() +
    houses() +
    kid(52, 142, {
      ...K[5],
      mouth: 'f',
      b: [38, -88],
      lean: 8,
      s: 1.05,
      f: [-14, 0],
      g: [16, -8],
    }) +
    path('M92 52 q36 -30 72 -6', '#ffffffcc', 3.4) +
    litter(172, 52, 1, 48) +
    litter(150, 142, 3),
  'u7-b-5': () =>
    street() +
    houses() +
    tree(186, 122, 0.95) +
    kid(100, 142, { ...K[4], mouth: 'd', b: [8, -62], s: 1.05 }) +
    litter(24, 132, 1, 80) +
    litter(58, 146, 3) +
    litter(140, 138, 2, 96) +
    litter(172, 148, 3, 20) +
    litter(36, 150, 2, 60) +
    litter(128, 150, 1, 30) +
    litter(76, 128, 3, 44),
  'u7-b-6': () =>
    street() +
    houses() +
    kid(66, 142, {
      ...K[3],
      mouth: 'f',
      brows: true,
      lean: -6,
      a: [-28, -56],
      f: [-10, 0],
      g: [42, -38],
      s: 1.05,
    }) +
    burst(120, 104, '#c0563b') +
    binProp(158, 140, 1.25, 26) +
    litter(186, 66, 1, 60) +
    litter(140, 52, 3, 30),
};
