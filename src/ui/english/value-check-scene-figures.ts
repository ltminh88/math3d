// The children in the value-check scenes: one figure posed by its hands and feet, sitting,
// on the floor or lying down, with hair, clothes and face changed from scene to scene.
import { at, circ, ell, line, path, rect, spin } from './value-check-scene-shapes';

export type Mouth = 'u' | 'd' | 'f' | 'o';

export interface KidLook {
  readonly shirt?: string;
  readonly pants?: string;
  readonly hair?: string;
  /** Hair shape: 1 short, 2 long, 3 two buns, 4 curly. */
  readonly style?: 1 | 2 | 3 | 4;
  readonly mouth?: Mouth;
  readonly hat?: string;
  readonly skin?: string;
  readonly brows?: boolean;
}

const MOUTHS: Readonly<Record<Mouth, string>> = {
  u: path('M-5 -61 q5 5 10 0', '#7a3b2e', 2.4),
  d: path('M-5 -58 q5 -5 10 0', '#7a3b2e', 2.4),
  f: line(-4, -60, 4, -60, '#7a3b2e', 2.4),
  o: ell(0, -60, 3.4, 4.4, '#7a3b2e'),
};

/** Head, hair and face with the chin near y=-54, shared by every pose. */
export function head(look: KidLook): string {
  const skin = look.skin ?? '#f6c79b';
  const hair = look.hair ?? '#3d2b20';
  const style = look.style ?? 1;
  const behind =
    style === 2
      ? rect(-17, -78, 9, 34, hair, 4.5) + rect(8, -78, 9, 34, hair, 4.5)
      : style === 3
        ? circ(-13, -76, 7, hair) + circ(13, -76, 7, hair)
        : '';
  const top =
    style === 4
      ? [-10, -4, 3, 10].map((x, i) => circ(x, -76 - (i % 2) * 3, 7, hair)).join('')
      : path('M-13 -68 a13 13 0 0 1 26 0 l0 -3 a13 11 0 0 0 -26 0 z', hair, 1, hair) +
        ell(0, -76, 13, 8, hair);
  const hat = look.hat
    ? ell(0, -74, 19, 5, look.hat) + path('M-12 -74 a12 11 0 0 1 24 0 z', look.hat, 1, look.hat)
    : '';
  const brows = look.brows
    ? line(-8, -72, -2, -69, '#3d2b20', 2.2) + line(8, -72, 2, -69, '#3d2b20', 2.2)
    : '';
  return (
    behind +
    circ(0, -66, 13, skin) +
    top +
    hat +
    circ(-5, -66, 1.9, '#2b1c14') +
    circ(5, -66, 1.9, '#2b1c14') +
    brows +
    ell(-9, -61, 3.4, 2.2, '#f2a48f') +
    ell(9, -61, 3.4, 2.2, '#f2a48f') +
    MOUTHS[look.mouth ?? 'u']
  );
}

export interface KidPose extends KidLook {
  /** Hands, relative to the feet. */
  readonly a?: readonly [number, number];
  readonly b?: readonly [number, number];
  /** Feet, relative to the standing place. */
  readonly f?: readonly [number, number];
  readonly g?: readonly [number, number];
  readonly s?: number;
  readonly flip?: boolean;
  readonly lean?: number;
}

const arm = (side: number, hand: readonly [number, number], shirt: string, skin: string): string =>
  line(side * 8, -48, hand[0], hand[1], skin, 6) +
  circ(side * 8, -48, 6.5, shirt) +
  circ(hand[0], hand[1], 4, skin);

const leg = (foot: readonly [number, number], pants: string): string =>
  line(0, -26, foot[0], foot[1] - 3, pants, 8) + ell(foot[0] + 2, foot[1] - 2, 7, 4, '#4a3a32');

/** A standing child, feet on (x, y) and about 84 tall, posed by its hands and feet. */
export function kid(x: number, y: number, pose: KidPose = {}): string {
  const shirt = pose.shirt ?? '#e4572e';
  const skin = pose.skin ?? '#f6c79b';
  const body =
    leg(pose.f ?? [-9, 0], pose.pants ?? '#38618c') +
    leg(pose.g ?? [10, 0], pose.pants ?? '#38618c') +
    arm(-1, pose.a ?? [-20, -34], shirt, skin) +
    rect(-11, -54, 22, 30, shirt, 9) +
    rect(-11, -32, 22, 6, '#00000018', 3) +
    arm(1, pose.b ?? [20, -34], shirt, skin) +
    head(pose);
  const more = `${pose.flip ? ' scale(-1 1)' : ''}${pose.s ? ` scale(${pose.s})` : ''}`;
  return at(x, y, pose.lean ? spin(pose.lean, 0, -10, body) : body, more);
}

/** A child sitting on (x, y): the seat line, with the feet hanging or resting below it. */
export function kidSit(x: number, y: number, pose: KidPose = {}): string {
  const shirt = pose.shirt ?? '#e4572e';
  const skin = pose.skin ?? '#f6c79b';
  const pants = pose.pants ?? '#38618c';
  const legs = [-10, 11]
    .map(
      (dx) =>
        line(dx * 0.4, -4, dx, -2, pants, 9) +
        line(dx, -2, dx, 20, pants, 7) +
        ell(dx + 2, 22, 7, 4, '#4a3a32'),
    )
    .join('');
  const body =
    legs +
    arm(-1, pose.a ?? [-20, -20], shirt, skin) +
    rect(-11, -54, 22, 32, shirt, 9) +
    arm(1, pose.b ?? [20, -20], shirt, skin) +
    head(pose);
  const more = `${pose.flip ? ' scale(-1 1)' : ''}${pose.s ? ` scale(${pose.s})` : ''}`;
  return at(x, y, pose.lean ? spin(pose.lean, 0, -6, body) : body, more);
}

/** A child sitting on the floor at (x, y), legs out in front. */
export function kidFloor(x: number, y: number, pose: KidPose = {}): string {
  const shirt = pose.shirt ?? '#e4572e';
  const skin = pose.skin ?? '#f6c79b';
  const pants = pose.pants ?? '#38618c';
  const legs = [-1, 1]
    .map((side) => line(0, -4, side * 22, -1, pants, 9) + ell(side * 25, -2, 7, 4.5, '#4a3a32'))
    .join('');
  const body =
    legs +
    arm(-1, pose.a ?? [-22, -16], shirt, skin) +
    rect(-11, -54, 22, 34, shirt, 9) +
    arm(1, pose.b ?? [22, -16], shirt, skin) +
    head(pose);
  const more = `${pose.flip ? ' scale(-1 1)' : ''}${pose.s ? ` scale(${pose.s})` : ''}`;
  return at(x, y, body, more);
}

/** A child lying down, head at (x, y) and the body running to the right. */
export function kidLie(x: number, y: number, pose: KidPose = {}): string {
  const shirt = pose.shirt ?? '#e4572e';
  const pants = pose.pants ?? '#38618c';
  const body =
    rect(8, -9, 40, 17, shirt, 8) +
    rect(44, -8, 34, 14, pants, 7) +
    ell(82, -2, 7, 4.5, '#4a3a32') +
    line(16, -2, pose.a?.[0] ?? 34, pose.a?.[1] ?? -16, pose.skin ?? '#f6c79b', 6) +
    at(0, 66, head(pose));
  return at(x, y, body, pose.s ? ` scale(${pose.s})` : '');
}

/** Two or three sleep marks drifting up from (x, y), drawn as strokes rather than letters. */
export const doze = (x: number, y: number): string =>
  [
    [0, 0, 7],
    [12, -14, 10],
    [27, -32, 13],
  ]
    .map(([dx, dy, w]) => {
      const [a, b, c] = [x + (dx as number), y + (dy as number), w as number];
      return path(`M${a} ${b} h${c} l-${c} ${c * 0.8} h${c}`, '#7d8fb3', 3);
    })
    .join('');

/** The children who take turns through the scenes, so no one child is always on one side. */
export const LOOKS: readonly KidLook[] = [
  { shirt: '#e4572e', pants: '#38618c', hair: '#3d2b20', style: 1 },
  { shirt: '#2a9d8f', pants: '#5b4a8a', hair: '#241812', style: 3 },
  { shirt: '#f2b705', pants: '#38618c', hair: '#5e3a1e', style: 2 },
  { shirt: '#5b8dc9', pants: '#c0563b', hair: '#241812', style: 4, skin: '#c98a5e' },
  { shirt: '#d94f70', pants: '#2f5d50', hair: '#3d2b20', style: 2 },
  { shirt: '#7a9e7e', pants: '#7a4a2b', hair: '#241812', style: 1, skin: '#a96f45' },
];
