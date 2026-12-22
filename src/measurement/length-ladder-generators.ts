// Length-ladder generators (boost, Phase 1B): the ladder itself, adjacent
// conversions and far conversions. Every item carries its `length-ladder`
// scene (2B). The ladder level comes from the skill
// tier (tier 1 -> L0-1, tier 2 -> L2-3, tier 3 -> L4-5); m<->mm only at L2+.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import {
  type Candidate,
  numberStep,
  pickName,
  reasoningItem,
  ref,
} from '../reasoning/reasoning-distractors';
import { bugConvertValue, dedupeCandidates, lenQtyChoiceStep } from './length-bug-catalogue';
import { pickLengthForm } from './length-forms';
import { pickFittingObject, unitWord } from './length-objects';
import { type LengthItem, ladderScene, lengthItem } from './length-scene-types';
import {
  convertLength,
  formatQty,
  LENGTH_LADDER,
  type LengthUnit,
  MM_PER_UNIT,
} from './length-units';
import { LENGTH_LADDER_MAX } from './measurement-ranges';

const ADJACENT: readonly (readonly [LengthUnit, LengthUnit])[] = [
  ['m', 'dm'],
  ['dm', 'cm'],
  ['cm', 'mm'],
];
const FAR: readonly (readonly [LengthUnit, LengthUnit])[] = [
  ['m', 'cm'],
  ['dm', 'mm'],
];

/** One rung of a chain: the value in that unit, or '?' for the blank. */
function chainString(values: readonly (number | null)[], units: readonly LengthUnit[]): string {
  return values
    .map((v, i) => (v === null ? '?' : formatQty(v, units[i] as LengthUnit)))
    .join(' = ');
}

/**
 * meas-len-ladder: one blank in a x10 / ÷10 chain. L0-1 chains have 2 rungs and
 * only go down (x10); L2+ chains have 3 rungs and may divide.
 */
export const measLenLadder = (rng: Rng, tier: SkillTier, ladder: number): LengthItem => {
  const story = pickLengthForm(rng, tier, 'meas-len-ladder') === 'story';
  const down = ladder === 0 ? true : rng() < 0.5;
  const rungs = ladder >= 2 ? 3 : 2;
  const start = randInt(rng, 0, LENGTH_LADDER.length - rungs);
  // Down the ladder the units run big -> small (1 m = 10 dm = 100 cm); up the
  // ladder they run small -> big (100 cm = 10 dm = 1 m) — the numbers are
  // equal quantities either way.
  const units = down
    ? LENGTH_LADDER.slice(start, start + rungs)
    : LENGTH_LADDER.slice(start, start + rungs).reverse();
  // Down starts small (n, n*10, n*100); up starts big and divides by 10.
  const first = down
    ? randInt(rng, 1, Math.floor(LENGTH_LADDER_MAX / 10 ** (rungs - 1)))
    : randInt(rng, 1, 9) * 10 ** (rungs - 1);
  const values = units.map((_, i) => (down ? first * 10 ** i : first / 10 ** i));
  const blankAt = randInt(rng, 0, rungs - 1);
  const answer = values[blankAt] as number;
  const shown = values.map((v, i) => (i === blankAt ? null : v));
  // The picture highlights the blank's rung and its neighbour, arrows in the
  // chain's direction (the pair alone would point the other way on up chains).
  const neighbour = blankAt === 0 ? 1 : blankAt - 1;
  const scene = {
    ...ladderScene(units[blankAt] as LengthUnit, units[neighbour] as LengthUnit),
    arrows: (down ? '×10' : ':10') as '×10' | ':10',
  };
  const chain = chainString(shown, units);
  // M4: the chain is the length of a real object, stated in its natural units.
  const item = story
    ? pickFittingObject(rng, {
        mms: [(values[0] as number) * MM_PER_UNIT[units[0] as LengthUnit]],
        units,
      })
    : null;
  return lengthItem(
    reasoningItem(
      'meas-len-ladder',
      tier,
      item
        ? ref('lenLadderStory', {
            who: pickName(rng),
            item,
            chain,
            blankUnit: units[blankAt] as LengthUnit,
          })
        : ref('lenLadder', { chain, blankUnit: units[blankAt] as LengthUnit }),
      [numberStep(ref('askLadderBlank'), answer)],
      values,
    ),
    scene,
  );
};

/** One adjacent conversion; number step at tier 1, bug-tagged choices above. */
export const measLenConvert = (rng: Rng, tier: SkillTier, _ladder: number): LengthItem => {
  const asStory = pickLengthForm(rng, tier, 'meas-len-convert') === 'story';
  const [big, small] = pick(rng, ADJACENT);
  const down = rng() < 0.5;
  const from = down ? big : small;
  const to = down ? small : big;
  const n = down ? randInt(rng, 1, 100) : randInt(rng, 1, 100) * 10;
  const answer = convertLength(n, from, to) as number;
  // M4: a child measured a real object (fallback: the plain fill-in).
  const item = asStory
    ? pickFittingObject(rng, { mms: [n * MM_PER_UNIT[from]], units: [from, to] })
    : null;
  const story = item
    ? ref('lenConvertStory', { who: pickName(rng), item, n, from, to })
    : ref('lenConvert', { n, from, to });
  const ask = item ? ref('askLenHowLongIn', { item, toWord: unitWord(to) }) : ref('askNumber');
  const scene = ladderScene(from, to);
  if (tier === 1)
    return lengthItem(
      reasoningItem('meas-len-convert', tier, story, [numberStep(ask, answer)]),
      scene,
    );
  const candidates = dedupeCandidates(
    (['unit-direction', 'ignore-unit'] as const).flatMap((bug) => {
      const v = bugConvertValue(bug, n, from, to);
      return v === null ? [] : [{ value: v, misconception: bug } satisfies Candidate<number>];
    }),
    answer,
  );
  return lengthItem(
    reasoningItem('meas-len-convert', tier, story, [
      lenQtyChoiceStep(rng, ask, answer, to, candidates),
    ]),
    scene,
  );
};

/** One far conversion (2 rungs, or m<->mm at L2+); number step at tier 1. */
export const measLenConvertFar = (rng: Rng, tier: SkillTier, ladder: number): LengthItem => {
  const asStory = pickLengthForm(rng, tier, 'meas-len-convert-far') === 'story';
  const pairs = ladder >= 2 ? [...FAR, ['m', 'mm'] as const] : FAR;
  const [big, small] = pick(rng, pairs);
  const down = rng() < 0.5;
  const from = down ? big : small;
  const to = down ? small : big;
  const factor = big === 'm' && small === 'mm' ? 1000 : 100;
  const n = down
    ? randInt(rng, 1, Math.floor(LENGTH_LADDER_MAX / factor))
    : randInt(rng, 1, Math.floor(LENGTH_LADDER_MAX / factor)) * factor;
  const answer = convertLength(n, from, to) as number;
  // M4: the noun really has this length in both units (a "1 dm fence" was
  // possible before); every far value fits at least the thread or the rope.
  const item = pickFittingObject(rng, { mms: [n * MM_PER_UNIT[from]], units: [from, to] });
  if (item === null) throw new Error(`meas-len-convert-far: no object for ${n} ${from}`);
  const story = ref(asStory ? 'lenConvertFarStory' : 'lenConvertFar', { item, n, from, to });
  const ask = asStory ? ref('askLenHowLongIn', { item, toWord: unitWord(to) }) : ref('askNumber');
  const scene = ladderScene(from, to);
  if (tier === 1)
    return lengthItem(
      reasoningItem('meas-len-convert-far', tier, story, [numberStep(ask, answer)]),
      scene,
    );
  const candidates = dedupeCandidates(
    (['unit-direction', 'unit-factor', 'dm-skipped', 'ignore-unit'] as const).flatMap((bug) => {
      const v = bugConvertValue(bug, n, from, to);
      return v === null ? [] : [{ value: v, misconception: bug } satisfies Candidate<number>];
    }),
    answer,
  );
  return lengthItem(
    reasoningItem('meas-len-convert-far', tier, story, [
      lenQtyChoiceStep(rng, ask, answer, to, candidates),
    ]),
    scene,
  );
};
