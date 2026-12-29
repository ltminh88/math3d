// Counting by touch takes a child of six longer than a quick answer: nobody touches nine apples in
// 8 seconds. With the marks of a plain question (leitner-box.ts) a counting skill would never move
// up a box, and the child would get its easiest questions for ever. So each thing of the picture
// adds its own time to both marks.
import type { PracticeItem, PracticeScene } from '../practice/practice-scene';
import type { Grade1Scene } from './pictures/grade1-scenes';

/** Touching one thing and saying its number. */
const MS_FOR_EACH_THING = 1500;

/**
 * How many things of the picture the child may touch to find the answer. A picture with nothing to
 * touch, or one that only comes with a hint, has none: its question keeps the marks of a plain one.
 */
export function thingsToTouch(scene: Grade1Scene): number {
  switch (scene.kind) {
    case 'g1-things-to-count':
    case 'g1-ten-frame':
    case 'g1-take-away':
      return scene.count;
    case 'g1-week-strip':
    case 'g1-lengths-compare':
    case 'g1-measure-cm':
    case 'g1-clock':
    case 'g1-one-flat-shape':
    case 'g1-shape-object':
    case 'g1-solid-object':
    case 'g1-where':
      return 0;
    case 'g1-shape-picture':
      return scene.pieces.length;
    case 'g1-two-groups':
      // Under the cloth there is nothing to touch; the visible group is what the child counts.
      return scene.mode === 'hidden' ? scene.first : scene.first + scene.second;
    case 'g1-two-rows':
      return scene.top + scene.bottom;
    case 'g1-bundles': {
      const first = scene.tens + scene.ones;
      if (!scene.second) return first;
      const second = scene.second.tens + scene.second.ones;
      // Joining, both groups can be touched; gone, the faded part cannot.
      return scene.second.way === 'join' ? first + second : first - second;
    }
    case 'g1-hundred-chart':
    case 'g1-number-card':
    case 'g1-column-sum':
    case 'g1-two-part-bar':
    case 'g1-word-picture':
      return 0;
  }
}

/** Told by its name, not by the list of drawings: whoever records an answer draws nothing. */
const isGrade1Scene = (scene: PracticeScene): scene is Grade1Scene => scene.kind.startsWith('g1-');

/** Extra time for a question with things to count; 0 for every other one. */
export function countingMs({ scene }: PracticeItem): number {
  return scene && isGrade1Scene(scene) ? thingsToTouch(scene) * MS_FOR_EACH_THING : 0;
}
