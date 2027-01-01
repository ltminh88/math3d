// Slips with paths of line segments, perimeter and area.
import { each, type Slip, type SlipTable, saying } from './wrong-answer-slip-types';

const EDGES = ['askBedEdge', 'askFence'];
const SQUARE_SIDE_FROM_AREA = ['askYellowSide', 'askYellowPaperSide'];

/** Along the house wall no edge is needed; at a gate or a path a piece of it is left open. */
const atTheGate = ({ story }: Slip) => story.endsWith('Gate');

/** Flowers on every face, edge or vertex of a cube: the remark names the part the story names. */
function flowers(remark: 'slipFlowersAdded' | 'slipFlowersOne') {
  return (slip: Slip) => {
    const { part } = slip.params;
    if (part === 'i:face') return saying(`${remark}Face`, 'per')(slip);
    if (part === 'i:edge') return saying(`${remark}Edge`, 'per')(slip);
    return part === 'i:vertex' ? saying(`${remark}Vertex`, 'per')(slip) : null;
  };
}

export const PERIMETER_AREA_SLIPS: SlipTable = {
  'add-instead-of-times': {
    askPerimSquare: 'slipSquarePlusFour',
    askSide: 'slipWireMinusFour',
    askAreaRectNum: 'slipAreaSidesAdded',
    askPolyLen: saying('slipPathCountPlusLength', 'n'),
    askDecorTotal: flowers('slipFlowersAdded'),
    askCm2Times: saying('slipCardsPlusArea', 'a'),
  },
  'perimeter-not-area': {
    ...each(['askAreaRectNum', 'askAreaSquareNum'], 'slipThatIsPerimeter'),
    askLeftArea: 'slipCutPerimeter',
  },
  'area-not-perimeter': {
    ...each(['askPerimRect', 'askPerimSquare'], 'slipThatIsArea'),
    ...each(SQUARE_SIDE_FROM_AREA, 'slipSideFromAreaByFour'),
  },
  'half-perimeter': {
    ...each(['askPerimRect', 'askAntWalk'], 'slipHalfWay'),
    askWidth: 'slipLengthOnce',
    ...each(EDGES, 'slipTwoSidesOnly'),
  },
  'all-sides': each(EDGES, 'slipWallSideToo'),
  'square-times-two': {
    askPerimSquare: 'slipSquareTwoSides',
    askSide: 'slipWireHalved',
    askAreaSquareNum: 'slipAreaTimesTwo',
    askWidth: 'slipWidthByFour',
  },
  'one-side-missed': {
    ...each(['askPerim', 'askPerimRect', 'askAntWalk'], 'slipSideMissed'),
    ...each(['askPolyLen', 'askPolyLenMm'], 'slipPieceMissed'),
    askPolyLonger: 'slipPathsAddAgain',
  },
  'wrong-step': {
    askPerim: 'slipSideTwice',
    askLeftArea: 'slipCutSide',
    askCm2Sum: 'slipAreasTakenAway',
    ...each(EDGES, (slip) => (atTheGate(slip) ? 'slipGapAdded' : 'slipWrongSideAtWall')),
  },
  'wrong-unit': { pickUnit: 'slipLengthUnit' },
  'one-step-only': {
    askPolyLen: saying('slipOnePiece', 'n'),
    askDecorTotal: flowers('slipFlowersOne'),
    askLeftArea: 'slipBeforeCutting',
    ...each(SQUARE_SIDE_FROM_AREA, 'slipRedAreaOnly'),
    askWidth: 'slipLengthAndWidth',
    ...each(EDGES, 'slipGapForgotten'),
  },
};
