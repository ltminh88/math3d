// The drawn scenes a value-check round can show, as neutral codes only: three scenes of one
// side and six of the other per scheduled unit, so a play draws one and two and a replay
// seldom repeats the same three. The pack holds the sentence; nothing here says what a unit
// is about — the drawings themselves live with the board (`value-check-scene-art.ts`), under
// these same codes.
import { VALUE_CHECK_UNITS } from './look-wb-kind-support';

export interface ValueCheckSceneSet {
  /** The side a play draws one scene from. */
  readonly a: readonly string[];
  /** The side a play draws two scenes from. */
  readonly b: readonly string[];
}

const codes = (unit: number, side: 'a' | 'b', count: number): string[] =>
  Array.from({ length: count }, (_, i) => `u${unit}-${side}-${i + 1}`);

/** Every scheduled unit's scene set, keyed by unit. */
export const VALUE_CHECK_SCENE_SETS: Readonly<Record<number, ValueCheckSceneSet>> = Object.freeze(
  Object.fromEntries(
    VALUE_CHECK_UNITS.map((unit) => [unit, { a: codes(unit, 'a', 3), b: codes(unit, 'b', 6) }]),
  ),
);

/** One unit's scene set; throws for a unit the schedule does not name. */
export function valueCheckSceneSet(unit: number): ValueCheckSceneSet {
  const set = VALUE_CHECK_SCENE_SETS[unit];
  if (!set) throw new Error(`value-check: no scene set for unit ${unit}`);
  return set;
}
