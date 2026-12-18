// Making a pack value-check item playable (pure): the pack brings the sentence, its gloss
// and its clip, and the game draws the scenes here, once per play — one scene of the unit's
// `a` side and two of its `b` side, shuffled so the answer is not always in the same place.
// There is no generator for this kind: without a pack item the round's own fallback plays.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { valueCheckSceneSet } from '../../content/look-wb/look-wb-value-check';
import type { ValueCheckItem } from '../../english-types';

/** The pack item with this play's three scene codes and the answer's place among them. */
export function withValueCheckScenes(item: ValueCheckItem, rng: Rng): ValueCheckItem {
  const set = valueCheckSceneSet(item.unit);
  const answerScene = pick(rng, set.a);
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
