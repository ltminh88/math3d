// The wrong scenes beside a sentence: another sentence's scene, never both pictures
// of the right one. One wrong scene shares the first picture, one shares the second,
// so the child must read the whole sentence. A sentence with no neighbour sharing
// exactly one picture is never dealt to those forms.
import type { Rng } from '../learning/seeded-rng';
import { pick, shuffled } from './viet-pick';
import { buttonSentences, type SceneSentence } from './viet-sentence-pick';

const pairKey = (pictures: readonly [string, string]): string => [...pictures].sort().join('|');

type Exclude<S extends SceneSentence> = (sentence: S) => boolean;

/** Other scenes that may stand beside this one: a different pair, not excluded. */
function neighbours<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  exclude: Exclude<S>,
): S[] {
  if (!target.pictures) return [];
  const seen = new Set([pairKey(target.pictures)]);
  const rest: S[] = [];
  for (const sentence of buttonSentences(table)) {
    if (exclude(sentence) || !sentence.pictures) continue;
    const key = pairKey(sentence.pictures);
    if (seen.has(key)) continue;
    seen.add(key);
    rest.push(sentence);
  }
  return rest;
}

const sharesOnly = (target: SceneSentence, other: SceneSentence, at: 0 | 1): boolean =>
  Boolean(
    target.pictures &&
      other.pictures &&
      other.pictures[at] === target.pictures[at] &&
      other.pictures[1 - at] !== target.pictures[1 - at],
  );

const DEAL_CACHE = new WeakMap<
  readonly SceneSentence[],
  WeakMap<SceneSentence, Map<string, boolean>>
>();

/** Two other sentences each share exactly one of this one's pictures, so the two
 * wrong scenes can be dealt and the child must read the whole sentence. Remembered
 * per table and target: the whole table is held against every sentence otherwise.
 * An exclusion carries its name with it, since each call builds a fresh closure and
 * the name is what the memory is kept under. */
export function canDealWrongScenes<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  excluded?: { readonly key: string; readonly test: Exclude<S> },
): boolean {
  const exclude = excluded?.test ?? (() => false);
  const excludeKey = excluded?.key ?? '';
  let byTarget = DEAL_CACHE.get(table);
  if (!byTarget) {
    byTarget = new WeakMap();
    DEAL_CACHE.set(table, byTarget);
  }
  let byKey = byTarget.get(target);
  if (!byKey) {
    byKey = new Map();
    byTarget.set(target, byKey);
  }
  let dealt = byKey.get(excludeKey);
  if (dealt === undefined) {
    let count = 0;
    dealt = neighbours(target, table, exclude).some(
      (other) => (sharesOnly(target, other, 0) || sharesOnly(target, other, 1)) && ++count === 2,
    );
    byKey.set(excludeKey, dealt);
  }
  return dealt;
}

/** A wrong scene stands on each side: one sharing the first picture, one the second. */
export function hasWrongSceneEachSide<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  exclude: Exclude<S> = () => false,
): boolean {
  const rest = neighbours(target, table, exclude);
  return (
    rest.some((other) => sharesOnly(target, other, 0)) &&
    rest.some((other) => sharesOnly(target, other, 1))
  );
}

/** Two wrong scenes: one sharing the first picture, one the second, when both stand. */
export function wrongSentences<S extends SceneSentence>(
  rng: Rng,
  target: S,
  table: readonly S[],
  exclude: Exclude<S> = () => false,
): S[] {
  const rest = neighbours(target, table, exclude);
  const first = rest.filter((other) => sharesOnly(target, other, 0));
  const second = rest.filter((other) => sharesOnly(target, other, 1));
  const chosen: S[] = [];
  if (first.length && second.length) chosen.push(pick(rng, first), pick(rng, second));
  else
    for (const one of shuffled(rng, [...first, ...second])) {
      if (chosen.length >= 2) break;
      if (!chosen.includes(one)) chosen.push(one);
    }
  if (chosen.length < 2) throw new Error('viet sentence: no two wrong scenes');
  return chosen;
}
