// Add/sub generator (boost, Phase 1B): the objects a child can add a piece onto or cut a
// piece off, and whether an object fits the length it is drawn at.

import { pick, type Rng } from '../learning/seeded-rng';
import type { Misconception } from '../reasoning/reasoning-types';
import { bugConvertValue, bugMixedValue } from './length-bug-catalogue';
import type { Mixed } from './length-mixed-unit-generators';
import { mixedMm } from './length-mixed-unit-generators';
import { convertLength, type LengthUnit, MM_PER_UNIT } from './length-units';

/** A part converted with the bug when it applies, correctly otherwise. */
export function partWithBug(
  bug: Misconception,
  value: number,
  from: LengthUnit,
  to: LengthUnit,
): number {
  return bugConvertValue(bug, value, from, to) ?? (convertLength(value, from, to) as number);
}

/** One mixed value converted with the bug when it applies, correctly otherwise. */
export function mixedWithBug(bug: Misconception, m: Mixed, to: LengthUnit): number {
  return (
    bugMixedValue(bug, m.big, m.bigUnit, m.small, m.smallUnit, to) ?? mixedMm(m) / MM_PER_UNIT[to]
  );
}

/** Long things a child can join a piece onto. R297 (4b): road and track
 * are gone — this skill's numbers never pass 10 m, so a 20 m road or a
 * 100 m running track could never be drawn honestly. R302: a curtain or a
 * garden bed is never lengthened either — they left the add list. */
export const LEN_ADD_OBJECTS = [
  'i:rope',
  'i:ribbon',
  'i:cloth',
  'i:wire',
  'i:thread',
  'i:yarn',
  'i:hose',
  'i:fence',
] as const;

/** R297 (4b): the true length range (mm) of each add-sub object. Cloth is
 * wider than OBJECTS (1–3 m) — a piece of cloth 20 cm long is a real piece
 * of cloth. R301: a wire is at least 1 m long — at the cm/mm scale the
 * pick uses a thread or a ribbon instead, never a 2 cm wire. */
const LEN_OBJECT_RANGES: Record<string, readonly [number, number]> = {
  'i:rope': [2000, 5000],
  'i:ribbon': [400, 600],
  'i:cloth': [200, 3000],
  'i:fence': [5000, 50000],
  'i:wire': [1000, 100000],
  'i:hose': [5000, 30000],
  'i:thread': [100, 200],
  'i:yarn': [100, 3000],
};

/** R301: objects you can cut a piece off. A garden bed, a fence or a
 * curtain is never "cut" — subtraction stories only use these. */
export const LEN_CUTABLE_OBJECTS = [
  'i:rope',
  'i:ribbon',
  'i:cloth',
  'i:wire',
  'i:thread',
  'i:yarn',
  'i:hose',
] as const;

/** R301: the object can be cut (subtraction stories only). */
export const isCuttableAddSubObject = (item: string): boolean =>
  (LEN_CUTABLE_OBJECTS as readonly string[]).includes(item);

/** R297 (4b): the object fits the length it is drawn at (mm) — no "9 dm
 * fence", no "1 m running track". Unknown items (road, track) never fit. */
export const addSubObjectFits = (item: string, mm: number): boolean => {
  const [lo, hi] = LEN_OBJECT_RANGES[item] ?? [0, -1];
  return lo <= mm && mm <= hi;
};

/** R302: add objects whose true range contains both the start length and
 * the joined length. */
export const addFittingObjects = (aMm: number, totalMm: number): string[] =>
  LEN_ADD_OBJECTS.filter((it) => addSubObjectFits(it, aMm) && addSubObjectFits(it, totalMm));

/** R297 (4b): pick an object whose true range contains the length (mm).
 * R301: subtraction picks from the cuttable pool only. R302: addition also
 * checks the joined length (totalMm). */
export function pickFittingItem(
  rng: Rng,
  mm: number,
  pool: readonly string[] = LEN_ADD_OBJECTS,
  totalMm?: number,
): string {
  return pick(
    rng,
    pool.filter(
      (item) =>
        addSubObjectFits(item, mm) && (totalMm === undefined || addSubObjectFits(item, totalMm)),
    ),
  );
}
