// Hint rungs 2-3 of the geometry questions, picked by what the child's step asks (pure). Rung 3
// names the next thing to do; rung 2 stays the definition behind the skill, except for the steps
// that calculate with what was found before. Keys are bare, in the mixed table.
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { GeometryHintKey } from './geometry-hint-strings';

type ByQuestion = Readonly<Record<string, GeometryHintKey>>;

const LOOK: ByQuestion = {
  askRow: 'lookCircleRow',
  askPolyLenMm: 'lookPolyUnits',
  askDecorTotal: 'lookDecorTotal',
};

/** "story/question" where the same question needs something else in another story. */
const PLAN: ByQuestion = {
  askAM: 'planMidHalf',
  fixMid: 'planMidHalf',
  askMB: 'planMidTakeAway',
  'midDouble/askAB': 'planMidDouble',
  'midSum/askAB': 'planMidJoin',
  'midCheck/isItTrue': 'planMidJudge',
  askR: 'planDiameterHalf',
  askD: 'planRadiusDouble',
  // The side of the square is given here, not the radius.
  'circleInSquareS/askD': 'planSquareDiameter',
  askSquareSide: 'planSquareSide',
  askRow: 'planCircleRow',
  askPolyLen: 'planPolyAdd',
  'polyEqual/askPolyLen': 'planPolyTimes',
  askPolyLenMm: 'planPolyUnits',
  askPolyLonger: 'planPolyCompare',
  'colCheckLook/isItTrue': 'planRulerJudge',
  'colGrassCheck/isItTrue': 'planRulerJudge',
  askColPick: 'planRulerPick',
  askColGrassPick: 'planRulerPick',
  askColCount: 'planRulerCount',
  askColGrassCount: 'planRulerCount',
  pickRightAngle: 'planPaperCorner',
  pickAllRightAngles: 'planPaperCorner',
  askRightCount: 'planCountCorners',
  'countRightClaim/isItTrue': 'planCountClaim',
  pickMostRight: 'planMostRight',
  pickOne_triangle: 'planCountSides',
  pickAll_triangle: 'planCountSides',
  pickOne_quad: 'planCountSides',
  pickAll_quad: 'planCountSides',
  pickOne_rect: 'planCheckCorners',
  pickAll_rect: 'planCheckCorners',
  pickOne_square: 'planCheckCorners',
  pickAll_square: 'planCheckCorners',
  askSideCD: 'planOppositeSide',
  askSideDA: 'planOppositeSide',
  askAntWalk: 'planWalkAround',
  askSideOf: 'planSideEnds',
  askVertexOf: 'planVertexFind',
  askCountRect: 'planCountJoined',
  askCountTri: 'planCountJoined',
  askMoreRect: 'planCountThenTake',
  askMoreTri: 'planCountThenTake',
  askSolidName: 'planReadEdges',
  pickAllCubes: 'planReadEachEdges',
  pickSolid_cube: 'planReadEachEdges',
  pickSolid_box: 'planReadEachEdges',
  pickSolid_cylinder: 'planStandsAndRolls',
  pickAllSolid_cylinder: 'planStandsAndRolls',
  pickSolid_sphere: 'planRollsAnyWay',
  pickAllSolid_sphere: 'planRollsAnyWay',
  askFaces: 'planCountFaces',
  askEdges: 'planCountEdges',
  askVertices: 'planCountVertices',
  askDecorTotal: 'planDecorTotal',
};

/** Null when the skill's own definition (rung 2) or the general geometry line (rung 3) fits. */
export function geometryFormHint(
  item: PracticeItem,
  rung: 2 | 3,
  stepIndex: number,
): GeometryHintKey | null {
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const table = rung === 2 ? LOOK : PLAN;
  return table[`${item.story.key}/${ask}`] ?? table[ask] ?? null;
}
