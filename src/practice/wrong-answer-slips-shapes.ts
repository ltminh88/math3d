// Slips with circles, flat shapes, solids, and counting shapes in a picture.
import type { GeoScene } from '../geometry/geo-scene-types';
import { each, type Slip, type SlipTable, saying } from './wrong-answer-slip-types';

/** A cube among the wrong solids has six flat faces too: "six flat faces" would not tell it apart. */
function notABox({ ctx, wrongLabel }: Slip) {
  const drawn = ctx.item.scene as GeoScene | undefined;
  if (drawn?.kind !== 'solids') return 'slipPickBox';
  const chosen = drawn.solids.find(({ label }) => label === wrongLabel.params?.l);
  return chosen?.solid === 'cube' ? 'slipCubeNotBox' : 'slipPickBox';
}

const PARTS_OF_A_SOLID = ['askEdges', 'askFaces', 'askVertices'];

export const SHAPE_SLIPS: SlipTable = {
  'radius-diameter-swap': {
    pickDiameter: 'slipDiameterNotRadius',
    pickRadius: 'slipRadiusNotDiameter',
    askR: 'slipRadiusDoubled',
    askSquareSide: 'slipSquareSideIsDiameter',
    askD: 'slipHalfDiameter',
    askRow: 'slipRowRadii',
  },
  'whole-not-half': { askR: 'slipWholeDiameter' },
  'not-through-centre': { pickDiameter: 'slipMissesCentre' },
  'one-step-only': { askRow: saying('slipRowOneCircle', 'count') },
  'wrong-shape': {
    pickRadius: 'slipRadiusFromCentre',
    pickOne_triangle: 'slipPickTriangle',
    pickOne_quad: 'slipPickQuad',
    pickOne_rect: 'slipPickRect',
    pickOne_square: 'slipPickSquare',
    pickSolid_box: notABox,
    pickSolid_cube: 'slipPickCube',
    pickSolid_cylinder: 'slipPickCylinder',
    pickSolid_sphere: 'slipPickSphere',
  },
  'equal-sides-only': { pickOne_rect: 'slipSlanted', pickOne_square: 'slipRhombus' },
  'right-angles-only': { pickOne_square: 'slipRectNotSquare' },
  'flat-not-solid': { askSolidName: 'slipFlatName' },
  'two-equal-is-cube': { askSolidName: 'slipSolidEdges' },
  'visible-only': each([...PARTS_OF_A_SOLID, 'askDecorTotal'], 'slipHiddenToo'),
  'not-a-right-angle': { pickRightAngle: 'slipSetSquare' },
  'upright-only': { pickRightAngle: 'slipUprightAngle' },
  'missed-count': {
    askRightCount: 'slipRightAnglesMissed',
    pickMostRight: 'slipRightAnglesEach',
    ...each(['askCountRect', 'askCountTri'], 'slipShapesMissed'),
    ...each(['askMoreRect', 'askMoreTri'], 'slipShapesFirst'),
    ...each(['askColCount', 'askColGrassCount'], 'slipRulerThrees'),
  },
  'half-not-double': { askAB: 'slipMidpointHalf' },
  'wrong-step': {
    askAB: 'slipMidpointEqual',
    ...each(PARTS_OF_A_SOLID, 'slipWhichPart'),
  },
};
