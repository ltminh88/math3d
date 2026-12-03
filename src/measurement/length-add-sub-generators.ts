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

/** Long things a child can join a piece onto. R297 (4b): road and track
 * are gone — this skill's numbers never pass 10 m, so a 20 m road or a
 * 100 m running track could never be drawn honestly. R302: a curtain or a
 * garden bed is never lengthened either — they left the add list. */
const LEN_ADD_OBJECTS = [
  'i:rope',
  'i:ribbon',
  'i:cloth',
  'i:wire',
  'i:thread',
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
  'i:thread': [10, 200],
};

/** R301: objects you can cut a piece off. A garden bed, a fence or a
 * curtain is never "cut" — subtraction stories only use these. */
const LEN_CUTABLE_OBJECTS = [
  'i:rope',
  'i:ribbon',
  'i:cloth',
  'i:wire',
  'i:thread',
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
const addFittingObjects = (aMm: number, totalMm: number): string[] =>
  LEN_ADD_OBJECTS.filter((it) => addSubObjectFits(it, aMm) && addSubObjectFits(it, totalMm));

/** R297 (4b): pick an object whose true range contains the length (mm).
 * R301: subtraction picks from the cuttable pool only. R302: addition also
 * checks the joined length (totalMm). */
function pickFittingItem(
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
    const per = MM_PER_UNIT[unit];
    let a = randInt(rng, 2, max);
    // R301: a subtraction leaves at least a quarter of the original.
    // R302: the joined piece is at least a fifth of the original.
    let b = add
      ? randInt(rng, Math.max(1, Math.ceil(a / 5)), max)
      : randInt(rng, 1, Math.max(1, Math.floor((3 * a) / 4)));
    if (add) {
      // R302: the joined length still fits the object's true range —
      // redraw while no add object fits both the start and the total.
      let guard = 0;
      while (addFittingObjects(a * per, (a + b) * per).length === 0 && guard < 100) {
        a = randInt(rng, 2, max);
        b = randInt(rng, Math.max(1, Math.ceil(a / 5)), max);
        guard += 1;
      }
      if (addFittingObjects(a * per, (a + b) * per).length === 0) {
        a = 2;
        b = 1;
      }
    }
    const answer = add ? a + b : a - b;
    // R297 (4b): the object fits the length it is drawn at.
    // R301: subtraction only uses objects you can cut.
    // R302: addition only uses objects you can join onto, and the joined
    // length fits the object.
    const item = pickFittingItem(
      rng,
      a * per,
      add ? LEN_ADD_OBJECTS : LEN_CUTABLE_OBJECTS,
      add ? (a + b) * per : undefined,
    );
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
    let a = bigUnit === 'm' ? randInt(rng, 1, 5) : randInt(rng, 2, 9);
    let aMm = a * MM_PER_UNIT[bigUnit];
    const perB = MM_PER_UNIT[smallUnit];
    let b: number;
    if (add) {
      // R302: the joined piece is at least a fifth of the original, the
      // total stays within the ladder, and the joined length still fits
      // the object's true range — redraw the pair while any of these fails.
      let guard = 0;
      let ok = false;
      b = 0;
      while (!ok && guard < 100) {
        const lo = Math.max(1, Math.ceil(aMm / 5 / perB));
        const hi = Math.min(90, Math.floor((LENGTH_LADDER_MAX - aMm) / perB));
        b = randInt(rng, lo, Math.max(lo, hi));
        ok = lo <= hi && addFittingObjects(aMm, aMm + b * perB).length > 0;
        if (!ok) {
          a = bigUnit === 'm' ? randInt(rng, 1, 5) : randInt(rng, 2, 9);
          aMm = a * MM_PER_UNIT[bigUnit];
        }
        guard += 1;
      }
      if (!ok) {
        a = 2;
        aMm = a * MM_PER_UNIT[bigUnit];
        b = Math.max(1, Math.ceil(aMm / 5 / perB));
      }
    } else {
      // R301: a subtraction leaves at least a quarter of the original.
      const bMax = Math.floor((3 * aMm) / 4 / perB);
      b = randInt(rng, 1, Math.max(1, Math.min(90, bMax)));
    }
    const bMm = b * perB;
    const total = (add ? aMm + bMm : aMm - bMm) / MM_PER_UNIT[to];
    // R297 (4b): the object fits the length it is drawn at.
    // R301: subtraction only uses objects you can cut.
    // R302: addition only uses objects you can join onto, and the joined
    // length fits the object.
    const item = pickFittingItem(
      rng,
      aMm,
      add ? LEN_ADD_OBJECTS : LEN_CUTABLE_OBJECTS,
      add ? aMm + bMm : undefined,
    );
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
  if (add) {
    // R302: the joined piece is at least a fifth of the original, and the
    // joined length still fits the object's true range — redraw the pair
    // while any of these fails.
    const fitsAdd = () =>
      mixedMm(m1) !== mixedMm(m2) &&
      mixedMm(m2) >= mixedMm(m1) / 5 &&
      addFittingObjects(mixedMm(m1), mixedMm(m1) + mixedMm(m2)).length > 0;
    let guard = 0;
    while (!fitsAdd() && guard < 100) {
      m1 = mk();
      m2 = mk();
      guard += 1;
    }
    if (!fitsAdd()) {
      m1 = { big: 2, bigUnit, small: 1, smallUnit };
      m2 = { big: 1, bigUnit, small: 1, smallUnit };
    }
  } else {
    // R301: with big fixed at 1 m, both values are "1 m x cm" and only
    // 1–8 cm is left after the cut. The sub draw widens big to 1–5 and
    // redraws the pair until the cut piece is smaller and the piece left
    // is at least a quarter of the original.
    const mkSub = (): Mixed => ({
      big: randInt(rng, 1, 5),
      bigUnit,
      small: randInt(rng, 1, 9),
      smallUnit,
    });
    const leavesEnough = () =>
      mixedMm(m1) > mixedMm(m2) && mixedMm(m1) - mixedMm(m2) >= mixedMm(m1) / 4;
    m1 = mkSub();
    m2 = mkSub();
    let guard = 0;
    while (!leavesEnough() && guard < 100) {
      m1 = mkSub();
      m2 = mkSub();
      guard += 1;
    }
    if (!leavesEnough()) {
      m1 = { big: 5, bigUnit, small: 9, smallUnit };
      m2 = { big: 1, bigUnit, small: 1, smallUnit };
    }
  }
  const to: LengthUnit = smallUnit;
  const total = (mixedMm(m1) + (add ? 1 : -1) * mixedMm(m2)) / MM_PER_UNIT[to];
  // R297 (4b): the object fits the first length it is drawn at.
  // R301: subtraction only uses objects you can cut.
  // R302: addition only uses objects you can join onto, and the joined
  // length fits the object.
  const item = pickFittingItem(
    rng,
    mixedMm(m1),
    add ? LEN_ADD_OBJECTS : LEN_CUTABLE_OBJECTS,
    add ? mixedMm(m1) + mixedMm(m2) : undefined,
  );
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
