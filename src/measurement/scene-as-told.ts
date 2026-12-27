// What a picture shows beyond its numbers, because the story says so: a red sheet is red, a
// flower bed leaves a path open and not a gate, two different packets are not "2 × sweets", and a
// jug does not say "100 ml" beside "how much does a yogurt cup hold?".
// Only the drawing changes; the dealt question and its scene stay as they are.
import type { PracticeItem, PracticeScene } from '../practice/practice-scene';

/** The bag only goes with a sum in kg and g. On a beam it would weigh against nothing, and the
 * child would read that as the answer to "1 kg ☐ 750 g": it lies on a flat scale. */
const BAG_BESIDE_A_SUM = /^(convert|gramCompareMixed|gramUnitExpr)/;
const RED_SHEET = /^squareFromRect/;

function asked(scene: PracticeScene | undefined, { key, params }: PracticeItem['story']) {
  if (scene?.kind === 'balance') {
    if (BAG_BESIDE_A_SUM.test(key)) return { platform: true };
    if (key === 'gramTotal' && params?.x !== params?.y) return { pair: true };
  }
  if (scene?.kind === 'jug' && key === 'estimateMl') return { hideCapacity: true };
  if (scene?.kind === 'rect') {
    if (RED_SHEET.test(key)) return { paper: 'red' };
    if (key === 'fenceBedGate') return { path: true };
  }
  return undefined;
}

export function sceneAsTold<T extends PracticeItem>({ scene, story }: T): T['scene'] {
  const more = asked(scene, story);
  return (more ? { ...scene, ...more } : scene) as T['scene'];
}
