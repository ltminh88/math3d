// The pictures of grade-1 maths, one file for each kind. They have a list of their own because a
// child touches them, while the pictures of the other levels stand still.
import type { PracticeScene } from '../../practice/practice-scene';
import { drawBundles } from './bundles-of-ten';
import { drawBundlesTwoGroups } from './bundles-two-groups';
import { drawClockOnTheHour } from './clock-on-the-hour-picture';
import { drawColumnSum } from './column-sum-picture';
import type { DrawGrade1Picture, Grade1Picture } from './grade1-picture';
import type { Grade1Scene, Grade1SceneKind } from './grade1-scenes';
import { drawHundredChart } from './hundred-chart';
import { drawLengthsCompare } from './lengths-compare-picture';
import { drawNumberCard } from './number-card';
import { drawOneFlatShape } from './one-flat-shape-picture';
import { drawRulerMeasure } from './ruler-measure-picture';
import { drawShapeObject } from './shape-object-picture';
import { drawShapePicture } from './shape-picture-picture';
import { drawSolidObject } from './solid-object-picture';
import { drawTakeAway } from './take-away-picture';
import { drawTenFrame } from './ten-frame-picture';
import { drawThingsToCount } from './things-to-count-picture';
import { drawTwoGroups } from './two-groups-picture';
import { drawTwoPartBar } from './two-part-bar-picture';
import { drawTwoRows } from './two-rows-picture';
import { drawWeekStrip } from './week-strip-picture';
import { drawWhere } from './where-picture';
import { drawWordPicture } from './word-picture-picture';

const PICTURES: {
  readonly [K in Grade1SceneKind]: DrawGrade1Picture<Extract<Grade1Scene, { kind: K }>>;
} = {
  'g1-things-to-count': drawThingsToCount,
  'g1-ten-frame': drawTenFrame,
  'g1-two-groups': drawTwoGroups,
  'g1-take-away': drawTakeAway,
  'g1-two-rows': drawTwoRows,
  'g1-bundles': (scene) => (scene.second ? drawBundlesTwoGroups(scene) : drawBundles(scene)),
  'g1-hundred-chart': drawHundredChart,
  'g1-number-card': drawNumberCard,
  'g1-week-strip': drawWeekStrip,
  'g1-lengths-compare': drawLengthsCompare,
  'g1-measure-cm': drawRulerMeasure,
  'g1-clock': drawClockOnTheHour,
  'g1-one-flat-shape': drawOneFlatShape,
  'g1-shape-object': drawShapeObject,
  'g1-shape-picture': drawShapePicture,
  'g1-solid-object': drawSolidObject,
  'g1-where': drawWhere,
  'g1-column-sum': drawColumnSum,
  'g1-two-part-bar': drawTwoPartBar,
  'g1-word-picture': drawWordPicture,
};

export const hasGrade1Picture = (kind: string): boolean => Object.hasOwn(PICTURES, kind);

export const isGrade1Scene = (scene: PracticeScene): scene is Grade1Scene =>
  hasGrade1Picture(scene.kind);

export function drawGrade1Picture(scene: Grade1Scene): Grade1Picture {
  // The kind names the one renderer that takes this very shape of scene.
  const picture = (PICTURES[scene.kind] as DrawGrade1Picture<Grade1Scene>)(scene);
  picture.element.classList.add(`dialog-scene--${scene.kind}`);
  return picture;
}
