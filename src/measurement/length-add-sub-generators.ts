// Add/sub generator (boost, Phase 1B): word problems that add or subtract
// lengths. Bug values come from the catalogue per part, then combine with the
// operation — so a bug and its value can never drift apart.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, numberStep, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import type { Misconception } from '../reasoning/reasoning-types';
import {
  bugConvertValue,
  bugMixedValue,
  dedupeCandidates,
  lenQtyChoiceStep,
} from './length-bug-catalogue';
import { pickLengthForm } from './length-forms';
import type { Mixed } from './length-mixed-unit-generators';
import { mixedMm } from './length-mixed-unit-generators';
import { type LengthItem, ladderScene, lengthItem, plainLadderScene } from './length-scene-types';
import { lenUnitExprForm } from './length-unit-expr-generators';
import { convertLength, formatMixed, type LengthUnit, MM_PER_UNIT } from './length-units';
import { LENGTH_LADDER_MAX } from './measurement-ranges';

/** A part converted with the bug when it applies, correctly otherwise. */
function partWithBug(bug: Misconception, value: number, from: LengthUnit, to: LengthUnit): number {
  return bugConvertValue(bug, value, from, to) ?? (convertLength(value, from, to) as number);
}

/** One mixed value converted with the bug when it applies, correctly otherwise. */
function mixedWithBug(bug: Misconception, m: Mixed, to: LengthUnit): number {
  return (
    bugMixedValue(bug, m.big, m.bigUnit, m.small, m.smallUnit, to) ?? mixedMm(m) / MM_PER_UNIT[to]
  );
}

/** Long things a child can join onto or cut a piece off. R297 (4b): road and
 * track are gone — this skill's numbers never pass 10 m, so a 20 m road or
 * a 100 m running track could never be drawn honestly. */
const LEN_OBJECTS = [
  'i:rope',
  'i:ribbon',
  'i:cloth',
  'i:fence',
  'i:wire',
  'i:gardenbed',
  'i:curtain',
  'i:hose',
  'i:thread',
] as const;

/** R297 (4b): the true length range (mm) of each add-sub object. Cloth is
 * wider than OBJECTS (1–3 m) — a piece of cloth 20 cm long is a real piece
 * of cloth. A wire fits any length, so the fitting pick below never comes
 * up empty. */
const LEN_OBJECT_RANGES: Record<string, readonly [number, number]> = {
  'i:rope': [2000, 5000],
  'i:ribbon': [400, 600],
  'i:cloth': [200, 3000],
  'i:fence': [5000, 50000],
  'i:wire': [10, 100000],
  'i:gardenbed': [1000, 5000],
  'i:curtain': [1000, 3000],
  'i:hose': [5000, 30000],
  'i:thread': [10, 200],
};

/** R297 (4b): the object fits the length it is drawn at (mm) — no "9 dm
 * fence", no "1 m running track". Unknown items (road, track) never fit. */
export const addSubObjectFits = (item: string, mm: number): boolean => {
  const [lo, hi] = LEN_OBJECT_RANGES[item] ?? [0, -1];
  return lo <= mm && mm <= hi;
};

/** R297 (4b): pick an object whose true range contains the length (mm). */
function pickFittingItem(rng: Rng, mm: number): string {
  return pick(
    rng,
    LEN_OBJECTS.filter((item) => addSubObjectFits(item, mm)),
  );
}

/** meas-len-add-sub: word problems that add or subtract lengths. */
export const measLenAddSub = (rng: Rng, tier: SkillTier, _ladder: number): LengthItem => {
  // Math plan Phase 5: one form draw per call (the draw itself shifts the
  // draws after it by one; pinned seeds are regenerated in the same PR).
  if (pickLengthForm(rng, tier, 'meas-len-add-sub') === 'unit-expr')
    return lenUnitExprForm(rng, tier);
  const add = rng() < 0.5;
  if (tier === 1) {
    // Same unit, number step: the operation itself is the lesson.
    const unit = pick(rng, ['m', 'dm', 'cm'] as const);
    const max = unit === 'm' ? 5 : 9;
    const a = randInt(rng, 2, max);
    const b = add ? randInt(rng, 1, max) : randInt(rng, 1, a - 1);
    const answer = add ? a + b : a - b;
    // R297 (4b): the object fits the length it is drawn at.
    const item = pickFittingItem(rng, a * MM_PER_UNIT[unit]);
    const story = ref(add ? 'lenAddStory' : 'lenSubStory', {
      item,
      a,
      ua: unit,
      b,
      ub: unit,
    });
    return lengthItem(
      reasoningItem('meas-len-add-sub', tier, story, [
        numberStep(ref(add ? 'lenAskTotal' : 'lenAskLeft', { to: unit }), answer),
      ]),
      plainLadderScene(),
    );
  }
  if (tier === 2) {
    // Two different units, one conversion: bug values per part, then combine.
    // Add keeps the total <= 1000 (so m only subtracts); sub keeps it positive.
    const [bigUnit, smallUnit] = pick(
      rng,
      add
        ? [
            ['dm', 'cm'],
            ['cm', 'mm'],
          ]
        : [
            ['m', 'cm'],
            ['dm', 'cm'],
            ['cm', 'mm'],
          ],
    ) as readonly [LengthUnit, LengthUnit];
    const to: LengthUnit = smallUnit;
    const a = bigUnit === 'm' ? 1 : randInt(rng, 2, 9);
    const aMm = a * MM_PER_UNIT[bigUnit];
    const perB = MM_PER_UNIT[smallUnit];
    const bMax = add ? Math.floor((LENGTH_LADDER_MAX - aMm) / perB) : Math.floor((aMm - 1) / perB);
    const b = randInt(rng, 1, Math.max(1, Math.min(90, bMax)));
    const bMm = b * perB;
    const total = (add ? aMm + bMm : aMm - bMm) / MM_PER_UNIT[to];
    // R297 (4b): the object fits the length it is drawn at.
    const item = pickFittingItem(rng, aMm);
    const story = ref(add ? 'lenAddStory' : 'lenSubStory', {
      item,
      a,
      ua: bigUnit,
      b,
      ub: smallUnit,
    });
    const candidates = dedupeCandidates(
      (['unit-factor', 'ignore-unit'] as const).flatMap((bug) => {
        const v =
          partWithBug(bug, a, bigUnit, to) + (add ? 1 : -1) * partWithBug(bug, b, smallUnit, to);
        return v > 0 && v <= LENGTH_LADDER_MAX && v !== total
          ? [{ value: v, misconception: bug } satisfies Candidate<number>]
          : [];
      }),
      total,
    );
    return lengthItem(
      reasoningItem('meas-len-add-sub', tier, story, [
        lenQtyChoiceStep(
          rng,
          ref(add ? 'lenAskTotal' : 'lenAskLeft', { to }),
          total,
          to,
          candidates,
        ),
      ]),
      ladderScene(bigUnit, smallUnit),
    );
  }
  // Tier 3: two mixed values, one operation (the bigger one is cut for sub).
  const pair = pick(rng, [
    ['m', 'cm'],
    ['dm', 'cm'],
  ] as const);
  const [bigUnit, smallUnit] = pair;
  const mk = (): Mixed => ({
    big: bigUnit === 'm' ? 1 : randInt(rng, 1, 5),
    bigUnit,
    small: randInt(rng, 1, 9),
    smallUnit,
  });
  let m1 = mk();
  let m2 = mk();
  while (mixedMm(m1) === mixedMm(m2)) m2 = mk();
  if (!add && mixedMm(m1) < mixedMm(m2)) [m1, m2] = [m2, m1];
  const to: LengthUnit = smallUnit;
  const total = (mixedMm(m1) + (add ? 1 : -1) * mixedMm(m2)) / MM_PER_UNIT[to];
  // R297 (4b): the object fits the first length it is drawn at.
  const item = pickFittingItem(rng, mixedMm(m1));
  const story = ref(add ? 'lenAddMixedStory' : 'lenSubMixedStory', {
    item,
    a: formatMixed(m1.big, m1.bigUnit, m1.small, m1.smallUnit),
    b: formatMixed(m2.big, m2.bigUnit, m2.small, m2.smallUnit),
  });
  const candidates = dedupeCandidates(
    (['mixed-concat', 'mixed-drop-big', 'unit-factor'] as const).flatMap((bug) => {
      const v = mixedWithBug(bug, m1, to) + (add ? 1 : -1) * mixedWithBug(bug, m2, to);
      return v > 0 && v <= LENGTH_LADDER_MAX && v !== total
        ? [{ value: v, misconception: bug } satisfies Candidate<number>]
        : [];
    }),
    total,
  );
  return lengthItem(
    reasoningItem('meas-len-add-sub', tier, story, [
      lenQtyChoiceStep(rng, ref(add ? 'lenAskTotal' : 'lenAskLeft', { to }), total, to, candidates),
    ]),
    ladderScene(bigUnit, smallUnit),
  );
};
