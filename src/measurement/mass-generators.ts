// KNTT T1 B31 Gam (balance with weights), B32 Mi-li-lít (jug with marks, pouring into cups),
// B33 Nhiệt độ (read, compare places, how much colder). Every amount <= 100 (no kg / l).

import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { type MassEverydayObject, PACKET_OBJECTS, SHARE_OBJECTS } from './mass-everyday-objects';
import {
  compareMixedForm,
  convertForm,
  pickWeightsForm,
  unitExprForm,
} from './mass-volume-convert-generators';
import { estimateForm } from './mass-volume-estimate-generators';
import { pickMassVolumeForm } from './mass-volume-forms';
import { nounLabel, pickOptions, twoNouns, weightsFor } from './measurement-distractors';

const balance = (item: string, count: number, grams: number) =>
  scene({ kind: 'balance', item, count, weights: weightsFor(grams) }, 32);

/** Pick a packet whose realistic range contains `grams` (R254). */
const pickPacket = (rng: Rng, grams: number, from: readonly MassEverydayObject[]) => {
  const fits = from.filter((p) => grams >= p.lo && grams <= p.hi);
  return pick(rng, fits.length > 0 ? fits : from).item;
};

export const measGram: GeoGenerator = (rng, tier) => {
  // Math plan Phase 4: new forms dispatch before the legacy tier branches.
  const form = pickMassVolumeForm(rng, tier, 'meas-gram');
  if (form === 'convert') return convertForm(rng, 'meas-gram', tier);
  if (form === 'compare-mixed') return compareMixedForm(rng, 'meas-gram', tier);
  if (form === 'estimate') return estimateForm(rng, 'meas-gram', tier);
  if (tier === 1) {
    // R258: the item is a real packet whose range contains its weight (a
    // 3 g sugar bag, a 97 g sugar bag are not real) — draw the grams inside
    // the packet ranges, then the weights that make them.
    const grams = randInt(rng, 30, 60);
    const item = pickPacket(rng, grams, PACKET_OBJECTS);
    const weights = weightsFor(grams);
    const s = scene({ kind: 'balance', item, count: 1, weights }, 32);
    return geoItem(
      'meas-gram',
      tier,
      ref('balanceRead', { item }),
      [numberStep(ref('askItemG', { item }), grams)],
      s,
      'g',
    );
  }
  if (tier === 2) {
    // R258: two real packets, each weight inside its own range, never equal.
    const [x, y] = twoNouns(
      rng,
      PACKET_OBJECTS.map((o) => o.item),
    );
    const rx = PACKET_OBJECTS.find((o) => o.item === x) as MassEverydayObject;
    const ry = PACKET_OBJECTS.find((o) => o.item === y) as MassEverydayObject;
    const a = randInt(rng, Math.max(10, rx.lo), Math.min(100, rx.hi));
    const bLo = Math.max(10, ry.lo);
    const bHi = Math.min(100, ry.hi);
    let b = randInt(rng, bLo, bHi);
    for (let i = 0; i < 20 && b === a; i++) b = randInt(rng, bLo, bHi);
    if (b === a) b = a < bHi ? a + 1 : a - 1;
    const options = pickOptions(rng, [
      { label: nounLabel(x), correct: a > b, misconception: 'wrong-step' },
      { label: nounLabel(y), correct: b > a, misconception: 'wrong-step' },
      { label: ref('sameWeight'), correct: false, misconception: 'near-miss' },
    ]);
    const steps: ReasoningStep[] = [
      { kind: 'choice', prompt: ref('askHeavier'), options },
      numberStep(ref('askHowMuchHeavier'), Math.abs(a - b)),
    ];
    return geoItem('meas-gram', tier, ref('heavier', { a, b, x, y }), steps, balance(x, 1, a), 'g');
  }
  // Tier 3: equal objects balance the weights -> total, then one object.
  // R254: the objects are real (a sweet is 3–10 g, an egg 40–50 g) and the
  // count is 2, so the total stays ≤ 100.
  const obj = pick(rng, SHARE_OBJECTS);
  const item = obj.item;
  const count = 2;
  const per = randInt(rng, obj.lo, obj.hi);
  const total = count * per;
  const steps = [
    numberStep(ref('askWeightsTotal'), total),
    qtyChoiceStep(rng, ref('askEachG', { item }), per, 'g', [
      { value: total, misconception: 'one-step-only' },
      { value: weightsFor(total).length, misconception: 'count-weights' },
      { value: total - count, misconception: 'minus-instead-of-divide' },
    ]),
  ];
  const story = ref('balanceShare', { count, item });
  return geoItem('meas-gram', tier, story, steps, balance(item, count, total), 'g', [total, per]);
};

/** B31 second skill: add / subtract masses (the first skill reads one pack / compares). */
export const measGramCalc: GeoGenerator = (rng, tier) => {
  const form = pickMassVolumeForm(rng, tier, 'meas-gram-calc');
  if (form === 'convert') return convertForm(rng, 'meas-gram-calc', tier);
  if (form === 'compare-mixed') return compareMixedForm(rng, 'meas-gram-calc', tier);
  if (form === 'unit-expr') return unitExprForm(rng, 'meas-gram-calc', tier);
  if (form === 'pick-weights') return pickWeightsForm(rng, 'meas-gram-calc', tier);
  if (form === 'estimate') return estimateForm(rng, 'meas-gram-calc', tier);
  // The two packets are real objects whose ranges contain their
  // weights (a noodle bag is 65–85 g, a cookie bag 30–90 g).
  // A packet a child buys weighs at least 30 g; the pair stays within 100 g.
  const a = 5 * randInt(rng, 6, 14);
  const b = 5 * randInt(rng, 6, Math.floor((100 - a) / 5));
  const x = pickPacket(rng, a, PACKET_OBJECTS);
  const y = pickPacket(
    rng,
    b,
    PACKET_OBJECTS.filter((p) => p.item !== x),
  );
  const story = ref('gramTotal', { x, y, a, b });
  const totalScene = balance(x, 2, a + b);
  if (tier === 1)
    return geoItem(
      'meas-gram-calc',
      tier,
      story,
      [numberStep(ref('askGramTotal'), a + b)],
      totalScene,
      'g',
    );
  if (tier === 2) {
    const steps = [
      qtyChoiceStep(rng, ref('askGramTotal'), a + b, 'g', [
        { value: a - b, misconception: 'wrong-step' },
        { value: a, misconception: 'one-step-only' },
        { value: b, misconception: 'one-step-only' },
      ]),
    ];
    return geoItem('meas-gram-calc', tier, story, steps, totalScene, 'g');
  }
  // Tier 3: two bags of sweets, then some sweets are taken out for guests
  // -> how many grams of sweets are left.
  // A plate of sweets for guests is at least 30 g, never 5 g.
  const c = 5 * randInt(rng, 6, Math.floor((a + b - 5) / 5));
  const steps = [
    numberStep(ref('askGramTotalSweets'), a + b),
    qtyChoiceStep(rng, ref('askGramLeft'), a + b - c, 'g', [
      { value: c, misconception: 'wrong-step' },
      { value: a + b, misconception: 'one-step-only' },
    ]),
  ];
  return geoItem(
    'meas-gram-calc',
    tier,
    ref('gramTotalLeft', { x: 'i:candyBag', y: 'i:candyBag', a, b, c }),
    steps,
    balance('i:candyBag', 2, a + b),
    'g',
    [a + b, a + b - c],
  );
};
