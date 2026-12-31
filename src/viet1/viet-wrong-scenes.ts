// The wrong scenes beside a sentence: another sentence's scene, never both pictures
// of the right one. One wrong scene shares the first picture, one shares the second,
// so the child must read the whole sentence. A sentence with no neighbour sharing
// exactly one picture is never dealt to those forms.
import type { Rng } from '../learning/seeded-rng';
import { pick, shuffled } from './viet-pick';
import { buttonSentences, type SceneSentence } from './viet-sentence-pick';

const PAIR_KEYS = new WeakMap<SceneSentence, string>();

/** A scene's picture pair as one key, remembered per sentence. */
function pairKey(sentence: SceneSentence): string {
  let key = PAIR_KEYS.get(sentence);
  if (key === undefined) {
    key = [...(sentence.pictures ?? [])].sort().join('|');
    PAIR_KEYS.set(sentence, key);
  }
  return key;
}

type Exclude<S extends SceneSentence> = (sentence: S) => boolean;

const BUTTON_CACHE = new WeakMap<readonly SceneSentence[], SceneSentence[]>();
const ROWS_CACHE = new WeakMap<readonly object[], unknown[]>();

/** Rows made from a table, remembered per table. */
export function cachedRows<T extends object, R>(table: readonly T[], make: (one: T) => R): R[] {
  let rows = ROWS_CACHE.get(table) as R[] | undefined;
  if (!rows) {
    rows = table.map(make);
    ROWS_CACHE.set(table, rows);
  }
  return rows;
}

/** The button sentences of a table, remembered: segmenting every picture each time
 * a neighbour is sought is the slow part of dealing a scene. */
function buttonRows<S extends SceneSentence>(table: readonly S[]): S[] {
  let rows = BUTTON_CACHE.get(table);
  if (!rows) {
    rows = buttonSentences(table);
    BUTTON_CACHE.set(table, rows);
  }
  return rows as S[];
}

/** Other scenes that may stand beside this one: a different pair, not excluded. */
function neighbours<S extends SceneSentence>(
  target: S,
  table: readonly S[],
  exclude: Exclude<S>,
): S[] {
  if (!target.pictures) return [];
  const seen = new Set([pairKey(target)]);
  const rest: S[] = [];
  for (const sentence of buttonRows(table)) {
    if (exclude(sentence) || !sentence.pictures) continue;
    const key = pairKey(sentence);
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
