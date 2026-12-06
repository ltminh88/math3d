// Compare / order / choose-the-unit generators (boost, Phase 1B). Order items
// use the `order` step kind (2B) — the child taps the tiles smallest first.
// Every item carries its `length-ladder` scene (2B).
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import {
  type Candidate,
  pickName,
  pickNames,
  reasoningItem,
  ref,
} from '../reasoning/reasoning-distractors';
import type { Misconception } from '../reasoning/reasoning-types';
import { lenTextChoiceStep } from './length-bug-catalogue';
import { OBJECTS, randomObjectLength } from './length-everyday-objects';
import { pickLengthForm } from './length-forms';
import { pickFittingObject } from './length-objects';
import { type LengthItem, lengthItem, plainLadderScene } from './length-scene-types';
import { formatQty, LENGTH_LADDER, type LengthUnit, MM_PER_UNIT } from './length-units';

type Qty = { readonly n: number; readonly unit: LengthUnit; readonly mm: number };

const qty = (n: number, unit: LengthUnit): Qty => ({ n, unit, mm: n * MM_PER_UNIT[unit] });

/** Two different units; L0-1 stays adjacent, higher rungs roam the ladder. */
function twoUnits(rng: Rng, ladder: number): readonly [LengthUnit, LengthUnit] {
  if (ladder < 2) {
    const i = randInt(rng, 0, LENGTH_LADDER.length - 2);
    return [LENGTH_LADDER[i] as LengthUnit, LENGTH_LADDER[i + 1] as LengthUnit];
  }
  const [a, b] = shuffle(rng, LENGTH_LADDER) as [LengthUnit, LengthUnit];
  return [a, b];
}

/** meas-len-compare: < = > across units. */
export const measLenCompare = (rng: Rng, tier: SkillTier, ladder: number): LengthItem => {
  const asStory = pickLengthForm(rng, tier, 'meas-len-compare') === 'story';
  const [ua, ub] = twoUnits(rng, ladder);
  const stepA = MM_PER_UNIT[ua];
  const aMm = randInt(rng, Math.ceil(20 / stepA), Math.floor(1000 / stepA)) * stepA;
  const a = qty(aMm / stepA, ua);
  // Equal a quarter of the time (only when the value divides into the other unit);
  // otherwise a nearby value in the other unit — always a whole multiple of it,
  // so the shown number is never fractional.
  const stepB = MM_PER_UNIT[ub];
  const equal = rng() < 0.25 && aMm % stepB === 0;
  let bMm: number;
  if (equal) {
    bMm = aMm;
  } else {
    const near = [1, 2, 3, 5]
      .flatMap((k) => [aMm + k * stepB, aMm - k * stepB])
      .filter((v) => v >= 10 && v <= 1000 && v !== aMm && v % stepB === 0);
    bMm =
      near.length > 0
        ? pick(rng, near)
        : ([stepB, stepB * 2, stepB * 10].find((v) => v <= 1000 && v !== aMm) ?? aMm);
  }
  const b = qty(bMm / stepB, ub);
  const sign = a.mm === b.mm ? '=' : a.mm > b.mm ? '>' : '<';
  const wrongSigns = (['<', '=', '>'] as const).filter((s) => s !== sign);
  const bareOrder = a.n === b.n ? '=' : a.n > b.n ? '>' : '<';
  const candidates: Candidate<string>[] = wrongSigns.map((s) => ({
    value: s,
    misconception: (s === '='
      ? 'near-miss'
      : bareOrder === s
        ? 'ignore-unit'
        : 'unit-direction') as Misconception,
  }));
  // M4: two children measure the same kind of thing they each own.
  const item = asStory
    ? pickFittingObject(rng, { mms: [a.mm, b.mm], units: [ua, ub], ownable: true })
    : null;
  const nums = { a: a.n, ua, b: b.n, ub };
  const [p, q] = item ? pickNames(rng) : ['', ''];
  const story = item ? ref('lenCompareStory', { p, q, item, ...nums }) : ref('lenCompare', nums);
  return lengthItem(
    reasoningItem('meas-len-compare', tier, story, [
      lenTextChoiceStep(rng, ref('lenPickSign'), sign, candidates, (s) => ref('lenSign', { s })),
    ]),
    plainLadderScene(),
  );
};

/** Three quantities, smallest first; the child taps the tiles in order. */
export const measLenOrder = (rng: Rng, tier: SkillTier, ladder: number): LengthItem => {
  const asStory = pickLengthForm(rng, tier, 'meas-len-order') === 'story';
  const pool: readonly LengthUnit[] = ladder < 2 ? ['dm', 'cm', 'mm'] : ['m', 'dm', 'cm', 'mm'];
  const mms = new Set<number>();
  while (mms.size < 3) mms.add(randInt(rng, 1, 100) * 10);
  const used = new Set<LengthUnit>();
  const quantities = [...mms].map((mm) => {
    const dividing = pool.filter((u) => mm % MM_PER_UNIT[u] === 0);
    const fresh = dividing.filter((u) => !used.has(u));
    const unit = pick(rng, fresh.length > 0 ? fresh : dividing);
    used.add(unit);
    return qty(mm / MM_PER_UNIT[unit], unit);
  });
  const shown = shuffle(rng, quantities);
  const labelFor = (qs: readonly Qty[]): { a: string; b: string; c: string } => ({
    a: formatQty(qs[0]?.n ?? 0, qs[0]?.unit ?? 'cm'),
    b: formatQty(qs[1]?.n ?? 0, qs[1]?.unit ?? 'cm'),
    c: formatQty(qs[2]?.n ?? 0, qs[2]?.unit ?? 'cm'),
  });
  const correct = [...quantities].sort((x, y) => x.mm - y.mm);
  // Tiles in display order; the answer lists tile indices smallest first.
  const tiles = shown.map((q) => ref('lenQty', { n: q.n, unit: q.unit }));
  const answer = correct.map((q) => shown.indexOf(q));
  const objects = asStory ? orderObjects(rng, shown) : null;
  const story = objects
    ? ref('lenOrderStory', { who: pickName(rng), ...objects, ...labelFor(shown) })
    : ref('lenOrder', labelFor(shown));
  return lengthItem(
    reasoningItem('meas-len-order', tier, story, [
      { kind: 'order', prompt: ref('lenPickOrder'), tiles, answer },
    ]),
    plainLadderScene(),
  );
};

/** M4: three different things a child owns, each really that long (null: none fits). */
function orderObjects(rng: Rng, shown: readonly Qty[]): { x: string; y: string; z: string } | null {
  const picked: string[] = [];
  for (const q of shown) {
    const item = pickFittingObject(rng, {
      mms: [q.mm],
      units: [q.unit],
      ownable: true,
      exclude: picked,
    });
    if (item === null) return null;
    picked.push(item);
  }
  const [x = '', y = '', z = ''] = picked;
  return { x, y, z };
}

/** Objects a child does not measure with a ruler or tape: too big or tall,
 * or too small to measure (the mm grains and insects). */
export const NOT_MEASURED_BY_CHILD: readonly string[] = [
  'i:tree',
  'i:road',
  'i:door',
  'i:ant',
  'i:rice',
  'i:sesame',
  'i:pinhead',
  'i:sand',
];

/** meas-len-choose-unit: an everyday object, pick its unit (mm objects at L2+). */
export const measLenChooseUnit = (rng: Rng, tier: SkillTier, ladder: number): LengthItem => {
  const asStory = pickLengthForm(rng, tier, 'meas-len-choose-unit') === 'story';
  const pool = ladder >= 2 ? OBJECTS : OBJECTS.filter((o) => o.unit !== 'mm');
  const obj = pick(rng, pool);
  const n = randomObjectLength(rng, obj);
  const wrong = (['m', 'dm', 'cm', 'mm'] as const).filter((u) => u !== obj.unit);
  // M4: a child measured it but forgot the unit (same object and number).
  const story =
    asStory && !NOT_MEASURED_BY_CHILD.includes(obj.item)
      ? ref('lenChooseStory', { who: pickName(rng), item: obj.item, n })
      : ref('lenChooseObj', { item: obj.item, n });
  return lengthItem(
    reasoningItem('meas-len-choose-unit', tier, story, [
      lenTextChoiceStep(
        rng,
        ref('lenPickUnit'),
        obj.unit,
        wrong.map((u) => ({ value: u, misconception: 'wrong-unit' as const })),
        (u) => ref('lenUnit', { unit: u }),
      ),
    ]),
    plainLadderScene(),
  );
};
