// Everyday objects with realistic measure ranges (Math plan Phase 4): the
// estimate form draws the correct measure inside the range, so one object is
// many questions. Ranges stay obviously ordered in magnitude (a bag of rice
// vs a feather): the distractors sit ×10 / ÷10 away in absolute value, so a
// child who knows the order of magnitude cannot be fooled. Every number is
// ≤ 1 000 (M7); the draw step keeps the ÷10 distractor whole.
//
// R251: every range below was checked against the real world — a child who
// picks the real-life right answer must be marked right. So an object stays
// only when its realistic range fits the ≤ 100 g/ml cap the ×10 distractor
// forces (a small water bottle is 350–500 ml, a cup ~200 ml, an orange
// 150–250 g — none of those can be a ≤ 100 object); the small ones here are
// genuinely small (a lemon, a yogurt cup, an eye-drop bottle).
//
// R254: the same check, applied again to every object — the ×10 distractor
// must be wrong in real life too. A 50 kg rice bag is real, so the ×10
// distractor of a 4–6 kg "rice pouch" was right in real life; a 300–800 g
// puppy is real, so its ×10 distractor was right; a 500 g Tet candy bag is
// real; a real spoon is 5 ml. Those objects are out, replaced by objects
// whose ×10 distractor is genuinely wrong (a plastic chair, a grapefruit, a
// mandarin, a teacup). A schoolbag counts only when full of books, so the
// range is 2–4 kg with the string saying so.
import type { Unit } from '../geometry/geo-scene-types';

export interface EstimateObject {
  /** i18n key (`i:ricePouch` renders via `item_ricePouch`). */
  readonly item: string;
  readonly unit: Unit;
  /** Smallest / largest realistic measure, in `unit`. */
  readonly lo: number;
  readonly hi: number;
  /** The correct value is a multiple of `step`. */
  readonly step: number;
}

/** Mass objects for `meas-gram` / `meas-gram-calc` (exported for the sweep oracle). */
export const ESTIMATE_MASS: readonly EstimateObject[] = [
  { item: 'i:plasticChair', unit: 'kg', lo: 1, hi: 2, step: 1 },
  { item: 'i:watermelon', unit: 'kg', lo: 2, hi: 5, step: 1 },
  { item: 'i:schoolbag', unit: 'kg', lo: 2, hi: 4, step: 1 },
  { item: 'i:grapefruit', unit: 'kg', lo: 1, hi: 2, step: 1 },
  { item: 'i:lemon', unit: 'g', lo: 40, hi: 60, step: 10 },
  { item: 'i:egg', unit: 'g', lo: 40, hi: 60, step: 10 },
  { item: 'i:mandarin', unit: 'g', lo: 60, hi: 100, step: 10 },
];

/** Volume objects for `meas-ml` / `meas-ml-calc`. */
export const ESTIMATE_VOLUME: readonly EstimateObject[] = [
  { item: 'i:yogurtCup', unit: 'ml', lo: 100, hi: 100, step: 10 },
  { item: 'i:teaCup', unit: 'ml', lo: 30, hi: 50, step: 10 },
  { item: 'i:eyeDrops', unit: 'ml', lo: 10, hi: 10, step: 10 },
  { item: 'i:bigBottle', unit: 'l', lo: 1, hi: 2, step: 1 },
  { item: 'i:bucket', unit: 'l', lo: 5, hi: 10, step: 1 },
  { item: 'i:pot', unit: 'l', lo: 3, hi: 5, step: 1 },
];

/** Temperature situations for `meas-temperature` (fixed values, step 10). */
export const ESTIMATE_TEMP: readonly EstimateObject[] = [
  { item: 'i:boilingWater', unit: 'degC', lo: 100, hi: 100, step: 10 },
  { item: 'i:hotNoon', unit: 'degC', lo: 30, hi: 30, step: 10 },
  { item: 'i:coolMorning', unit: 'degC', lo: 20, hi: 20, step: 10 },
  { item: 'i:warmBath', unit: 'degC', lo: 40, hi: 40, step: 10 },
];
