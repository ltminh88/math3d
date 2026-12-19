// Making a pack value-check item playable (pure): the pack brings the sentence, its gloss
// and its clip, and the game draws the scenes here, once per play — one scene of the unit's
// `a` side and two of its `b` side, shuffled so the answer is not always in the same place.
// There is no generator for this kind: without a pack item the round's own fallback plays.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { valueCheckSceneSet } from '../../content/look-wb/look-wb-value-check';
import type { ValueCheckItem } from '../../english-types';
import { fingerprintOf } from '../english-item-fingerprint';

/**
 * The shown answer scene's fingerprint, recorded in the skill's `seen` like any shown
 * item (device-only, never in a save code). The item's own fingerprint stays one per
 * unit whatever a play drew; this one names the scene, so the next play can tell which
 * answer scene the child saw last and draw a different one.
 */
export function valueCheckSceneFingerprint(item: ValueCheckItem, scene: string): number {
  return fingerprintOf(`value-check-scene|${item.unit}|${item.sentence}|${scene}`);
}

/**
 * The pack item with this play's three scene codes and the answer's place among them.
 * `seen` is the skill's shown history (oldest first, newest last): the answer scene
 * shown newest is left out of the draw, so a replay never repeats it while the unit
 * has another; a unit with a single answer scene keeps that one.
 */
export function withValueCheckScenes(
  item: ValueCheckItem,
  rng: Rng,
  seen: readonly number[] = [],
): ValueCheckItem {
  const set = valueCheckSceneSet(item.unit);
  let lastShown: string | undefined;
  let lastAt = -1;
  for (const scene of set.a) {
    const at = seen.lastIndexOf(valueCheckSceneFingerprint(item, scene));
    if (at > lastAt) {
      lastAt = at;
      lastShown = scene;
    }
  }
  const pool = lastShown === undefined ? set.a : set.a.filter((scene) => scene !== lastShown);
  const answerScene = pick(rng, pool.length > 0 ? pool : set.a);
  const scenes = shuffle(rng, [answerScene, ...shuffle(rng, set.b).slice(0, 2)]);
  return { ...item, scenes, answer: scenes.indexOf(answerScene) };
}

/** The answer's place, for an item a play has drawn scenes for. */
export function valueCheckAnswer(item: ValueCheckItem): number {
  if (item.answer === undefined || item.scenes?.[item.answer] === undefined) {
    throw new Error('value-check: the item has no drawn scenes yet');
  }
  return item.answer;
}
