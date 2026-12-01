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
// genuinely small (a lemon, a yogurt cup, an eye-drop bottle). A rice pouch
// is 4–6 kg — a full rice bag is 25–50 kg, so the object is the pouch, not
// the bag. Sa Pa mornings can really be 1–5°C, so that situation is out;
// warm bath water (40°C) replaces it.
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
  { item: 'i:ricePouch', unit: 'kg', lo: 4, hi: 6, step: 1 },
  { item: 'i:watermelon', unit: 'kg', lo: 2, hi: 5, step: 1 },
  { item: 'i:schoolbag', unit: 'kg', lo: 3, hi: 5, step: 1 },
  { item: 'i:puppy', unit: 'kg', lo: 3, hi: 8, step: 1 },
  { item: 'i:lemon', unit: 'g', lo: 50, hi: 80, step: 10 },
  { item: 'i:egg', unit: 'g', lo: 40, hi: 60, step: 10 },
  { item: 'i:candyBag', unit: 'g', lo: 50, hi: 100, step: 10 },
];

/** Volume objects for `meas-ml` / `meas-ml-calc`. */
export const ESTIMATE_VOLUME: readonly EstimateObject[] = [
  { item: 'i:yogurtCup', unit: 'ml', lo: 100, hi: 100, step: 10 },
  { item: 'i:spoon', unit: 'ml', lo: 10, hi: 20, step: 10 },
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
