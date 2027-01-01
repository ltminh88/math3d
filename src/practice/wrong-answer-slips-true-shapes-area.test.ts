// What a remark says about a wrong button has to be so: each claim is worked out again here from
// the numbers and the picture of the question. This file: shapes, solids, perimeter and area.
import { expect, it } from 'vitest';
import type { GeoScene, Point } from '../geometry/geo-scene-types';
import { classify, rightAngles } from '../geometry/geometry-test-oracles';
import {
  n,
  rightNumber,
  type SlipCase,
  type Truth,
  untrue,
  wrongNumber,
} from './wrong-answer-slip-test-cases';

const scene = <K extends GeoScene['kind']>(c: SlipCase, kind: K) => {
  const drawn = c.scene as GeoScene;
  if (drawn?.kind !== kind) throw new Error(`${c.at} has no picture of the kind ${kind}`);
  return drawn as Extract<GeoScene, { kind: K }>;
};
const chosen = <T extends { readonly label: string }>(c: SlipCase, drawn: readonly T[]): T =>
  drawn.find(({ label }) => label === c.wrong.params?.l) as T;

/** Where the ends of the chosen line lie on the circle; null is its centre. */
const ends = (c: SlipCase) =>
  [c.wrong.params?.a, c.wrong.params?.b].map(
    (end) => scene(c, 'circle').points.find(({ label }) => label === end)?.angleDeg,
  );
const fromTheCentre = (c: SlipCase) => ends(c).includes(null);
const acrossTheCentre = (c: SlipCase) => {
  const [a, b] = ends(c) as [number, number];
  return !fromTheCentre(c) && Math.abs(a - b) === 180;
};

const corners = (c: SlipCase) => chosen(c, scene(c, 'shapes').shapes).vertices;
const sidesAllEqual = (vs: readonly Point[]) => {
  const lengths = vs.map(([x, y], i) => {
    const [nextX, nextY] = vs[(i + 1) % vs.length] as Point;
    return (nextX - x) ** 2 + (nextY - y) ** 2;
  });
  return lengths.every((length) => length === lengths[0]);
};
const angle = (c: SlipCase) => chosen(c, scene(c, 'angles').angles);
const solid = (c: SlipCase) => chosen(c, scene(c, 'solids').solids).solid;

const PARTS = { edge: 12, face: 6, vertex: 8 } as const;
/** From the front a cuboid shows three faces, all edges but three, all corners but one. */
const SEEN = { edge: 9, face: 3, vertex: 7 } as const;
const partAsked = (c: SlipCase) =>
  c.told.part === undefined
    ? ({ askEdges: 'edge', askFaces: 'face', askVertices: 'vertex' } as const)[
        c.form as 'askEdges' | 'askFaces' | 'askVertices'
      ]
    : (String(c.told.part).slice(2) as keyof typeof PARTS);

const SHAPES: Readonly<Record<string, Truth>> = {
  slipDiameterNotRadius: fromTheCentre,
  slipRadiusNotDiameter: acrossTheCentre,
  slipMissesCentre: (c) => !fromTheCentre(c) && !acrossTheCentre(c),
  slipRadiusFromCentre: (c) => !fromTheCentre(c) && !acrossTheCentre(c),
  slipRadiusDoubled: (c) => wrongNumber(c) === n(c, 'd') * 2,
  slipWholeDiameter: (c) =>
    wrongNumber(c) === (c.told.d ?? c.told.s) && rightNumber(c) * 2 === wrongNumber(c),
  slipSquareSideIsDiameter: (c) => wrongNumber(c) === n(c, 'r') && rightNumber(c) === n(c, 'r') * 2,
  slipHalfDiameter: (c) => wrongNumber(c) * 2 === n(c, 's') && rightNumber(c) === n(c, 's'),
  slipRowRadii: (c) => wrongNumber(c) === n(c, 'r') * n(c, 'count'),
  slipRowOneCircle: (c) => wrongNumber(c) === n(c, 'r') * 2,
  slipPickTriangle: (c) => corners(c).length !== 3,
  slipPickQuad: (c) => corners(c).length !== 4,
  slipPickRect: (c) => corners(c).length !== 4 || rightAngles(corners(c)) !== 4,
  slipPickSquare: (c) =>
    corners(c).length !== 4 || rightAngles(corners(c)) !== 4 || !sidesAllEqual(corners(c)),
  slipSlanted: (c) => corners(c).length === 4 && rightAngles(corners(c)) < 4,
  slipRhombus: (c) =>
    corners(c).length === 4 && sidesAllEqual(corners(c)) && rightAngles(corners(c)) < 4,
  slipRectNotSquare: (c) => classify(corners(c)) === 'rect',
  slipPickBox: (c) => ['cylinder', 'sphere'].includes(String(solid(c))),
  slipCubeNotBox: (c) => solid(c) === 'cube',
  slipPickCube: (c) => solid(c) !== 'cube',
  slipPickCylinder: (c) => solid(c) !== 'cylinder',
  slipPickSphere: (c) => solid(c) !== 'sphere',
  slipFlatName: (c) => ['nameRect', 'nameSquare'].includes(c.wrong.key),
  slipSolidEdges: (c) => {
    const lengths = new Set(scene(c, 'solids').solids[0]?.dims);
    return c.wrong.key === (lengths.size === 1 ? 'nameBox' : 'nameCube');
  },
  slipHiddenToo: (c) => wrongNumber(c) === SEEN[partAsked(c)] * (Number(c.told.per) || 1),
  slipWhichPart: (c) =>
    Object.values(PARTS).includes(wrongNumber(c) as 6) && wrongNumber(c) !== PARTS[partAsked(c)],
  slipSetSquare: (c) => angle(c).degrees !== 90,
  slipUprightAngle: (c) => angle(c).degrees !== 90 && angle(c).rotationDeg === 0,
  slipRightAnglesMissed: (c) =>
    wrongNumber(c) < rightAngles(scene(c, 'shapes').shapes[0]?.vertices ?? []),
  slipRightAnglesEach: (c) =>
    scene(c, 'shapes').shapes.some(
      ({ vertices }) => rightAngles(vertices) > rightAngles(corners(c)),
    ),
  slipShapesMissed: (c) => wrongNumber(c) < rightNumber(c),
  // Too few are missing: this child counted too many. "You missed some" would lead it astray.
  slipShapesFirst: (c) => wrongNumber(c) < rightNumber(c) && wrongNumber(c) < n(c, 'target'),
  slipRulerThrees: (c) => scene(c, 'point-path').points.length >= 3,
  slipMidpointHalf: (c) => wrongNumber(c) === n(c, 'half'),
  slipMidpointEqual: (c) =>
    rightNumber(c) === n(c, 'half') * 2 && wrongNumber(c) - n(c, 'half') !== n(c, 'half'),
};

const around = (c: SlipCase) => 2 * (n(c, 'a') + n(c, 'b'));
const area = (c: SlipCase) => n(c, 'a') * n(c, 'b');
const atTheWall = (c: SlipCase) => c.story.key.endsWith('Wall') && n(c, 'a') > n(c, 'b');

/** The lengths written along the picture, in the unit of the answer. */
const pieces = (c: SlipCase): number[] => {
  const drawn = c.scene as GeoScene;
  if (drawn.kind === 'side-polygon') return [...drawn.sides];
  const inMm = c.form === 'askPolyLenMm';
  return scene(c, 'point-path').sideLabels.map(({ value, unit }) =>
    inMm && unit === 'cm' ? value * 10 : value,
  );
};
const total = (lengths: readonly number[]) => lengths.reduce((sum, length) => sum + length, 0);
const oneMissed = (lengths: readonly number[], said: number) =>
  lengths.some((length) => total(lengths) - length === said);

const PERIMETER_AREA: Readonly<Record<string, Truth>> = {
  slipSquarePlusFour: (c) => wrongNumber(c) === n(c, 's') + 4,
  slipWireMinusFour: (c) => wrongNumber(c) === n(c, 'p') - 4,
  slipAreaSidesAdded: (c) => wrongNumber(c) === n(c, 'a') + n(c, 'b'),
  slipPathCountPlusLength: (c) => wrongNumber(c) === n(c, 'n') + n(c, 'a'),
  slipFlowersAddedFace: (c) => c.told.part === 'i:face' && wrongNumber(c) === n(c, 'per') + 6,
  slipFlowersAddedEdge: (c) => c.told.part === 'i:edge' && wrongNumber(c) === n(c, 'per') + 12,
  slipFlowersAddedVertex: (c) => c.told.part === 'i:vertex' && wrongNumber(c) === n(c, 'per') + 8,
  slipThatIsPerimeter: (c) =>
    wrongNumber(c) === (c.told.s === undefined ? around(c) : n(c, 's') * 4),
  slipCutPerimeter: (c) => wrongNumber(c) === area(c) - 4 * n(c, 'c'),
  slipThatIsArea: (c) => wrongNumber(c) === (c.told.s === undefined ? area(c) : n(c, 's') ** 2),
  slipSideFromAreaByFour: (c) =>
    wrongNumber(c) === (2 * area(c)) / 4 && rightNumber(c) ** 2 === 2 * area(c),
  slipHalfWay: (c) => wrongNumber(c) === around(c) / 2,
  slipLengthOnce: (c) => wrongNumber(c) === n(c, 'p') - n(c, 'a'),
  slipTwoSidesOnly: (c) => atTheWall(c) && wrongNumber(c) === n(c, 'a') + n(c, 'b'),
  slipWallSideToo: (c) => atTheWall(c) && wrongNumber(c) === around(c),
  slipSquareTwoSides: (c) => wrongNumber(c) === n(c, 's') * 2,
  slipWireHalved: (c) => wrongNumber(c) === n(c, 'p') / 2,
  slipAreaTimesTwo: (c) => wrongNumber(c) === n(c, 's') * 2,
  slipWidthByFour: (c) => wrongNumber(c) === n(c, 'p') / 4,
  slipSideMissed: (c) =>
    oneMissed(
      c.form === 'askPerim' ? pieces(c) : [n(c, 'a'), n(c, 'b'), n(c, 'a'), n(c, 'b')],
      wrongNumber(c),
    ),
  slipPieceMissed: (c) =>
    oneMissed(
      c.told.n === undefined ? pieces(c) : Array.from({ length: n(c, 'n') }, () => n(c, 'a')),
      wrongNumber(c),
    ),
  slipPathsAddAgain: (c) => scene(c, 'point-path').paths.length === 2,
  slipSideTwice: (c) =>
    pieces(c).some((length) => total(pieces(c)) + length === wrongNumber(c)) &&
    rightNumber(c) === total(pieces(c)),
  slipCutSide: (c) => wrongNumber(c) === area(c) - n(c, 'c'),
  slipGapAdded: (c) => wrongNumber(c) === around(c) + n(c, 'g'),
  slipWrongSideAtWall: (c) => atTheWall(c) && wrongNumber(c) === n(c, 'a') * 2 + n(c, 'b'),
  slipLengthUnit: (c) => ['u_mm', 'u_cm', 'u_dm', 'u_m'].includes(c.wrong.key),
  slipOnePiece: (c) => wrongNumber(c) === n(c, 'a'),
  slipFlowersOneFace: (c) => c.told.part === 'i:face' && wrongNumber(c) === n(c, 'per'),
  slipFlowersOneEdge: (c) => c.told.part === 'i:edge' && wrongNumber(c) === n(c, 'per'),
  slipFlowersOneVertex: (c) => c.told.part === 'i:vertex' && wrongNumber(c) === n(c, 'per'),
  slipBeforeCutting: (c) => wrongNumber(c) === area(c),
  slipRedAreaOnly: (c) => wrongNumber(c) === area(c),
  slipLengthAndWidth: (c) => wrongNumber(c) === n(c, 'p') / 2,
  slipGapForgotten: (c) => wrongNumber(c) === around(c) && n(c, 'g') > 0,
  slipAreasTakenAway: (c) => wrongNumber(c) === n(c, 'a') - n(c, 'b'),
  slipCardsPlusArea: (c) => wrongNumber(c) === n(c, 'n') + n(c, 'a'),
};

it('remarks about circles, shapes and solids hold for the button they are about', () => {
  expect(untrue(SHAPES)).toEqual([]);
});

it('remarks about perimeter and area hold for the button they are about', () => {
  expect(untrue(PERIMETER_AREA)).toEqual([]);
});
