// Whole kilograms on a dial scale, the grade-2 weighing that lesson 7 reviews: read the needle, then
// at the higher tiers take away a weight the story tells. Every weight is one the thing really has,
// and the dial is the smallest that suits it, so the needle never hangs about near zero.
import type { GeoGenerator, GeoItem, GeoScene } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, numberStep, pickName, ref } from '../reasoning/reasoning-distractors';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { numbersEvery, printedBeside } from './kilogram-dial';

interface Weighed {
  readonly item: string;
  /** The whole kilograms it can really weigh. */
  readonly kg: readonly number[];
}

const kilograms = (lo: number, hi: number): number[] =>
  Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
/** Weights whose tick has no number on a big dial: those are the ones worth reading there. */
const unnumbered = (lo: number, hi: number): number[] =>
  kilograms(lo, hi).filter((kg) => kg % 5 !== 0);

const SHOP_GOODS: readonly Weighed[] = [
  { item: 'i:kgWatermelon', kg: kilograms(2, 5) },
  { item: 'i:kgPumpkin', kg: kilograms(2, 6) },
  { item: 'i:kgJackfruit', kg: kilograms(5, 10) },
  { item: 'i:kgRiceBag', kg: [5, 10] },
];
const CAT: Weighed = { item: 'i:kgCat', kg: kilograms(3, 5) };
const RABBIT: Weighed = { item: 'i:kgRabbit', kg: kilograms(2, 4) };
/** What a grade-3 child can lift onto a scale. */
const CHILD_CAN_LIFT: readonly Weighed[] = [
  CAT,
  RABBIT,
  { item: 'i:kgSchoolbag', kg: kilograms(2, 4) },
];

/** A dog or a packed suitcase, heavy enough for the dial to 20 kg. */
const HEAVY = [8, 20] as const;
const PAIRS = [
  ['i:kgRedSuitcase', 'i:kgBlueSuitcase'],
  ['i:kgBrownDog', 'i:kgBlackDog'],
] as const;
/** Reading and told weight: at least 2 kg apart, and their difference is not the told number. */
const COMPARED = unnumbered(...HEAVY).flatMap((kg) =>
  kilograms(HEAVY[0], kg - 2)
    .filter((told) => kg !== 2 * told)
    .map((told) => ({ kg, told })),
);

const BASKETS = [
  { fruit: 'i:kgOranges', full: 'i:kgOrangeBasket' },
  { fruit: 'i:kgMangoes', full: 'i:kgMangoBasket' },
  { fruit: 'i:kgApples', full: 'i:kgAppleBasket' },
] as const;
const PETS = [
  { ...CAT, held: 'i:kgChildWithCat' },
  { ...RABBIT, held: 'i:kgChildWithRabbit' },
] as const;

const onDial = (item: string, kg: number, max: number): GeoScene =>
  scene({ kind: 'balance', item, count: 1, weights: [], platform: true, dial: { kg, max } }, 32);

const question = (
  tier: SkillTier,
  story: PromptRef,
  steps: readonly ReasoningStep[],
  picture: GeoScene,
): GeoItem => geoItem('meas-kg-read', tier, story, steps, picture, 'kg');

/** Tier 1: one thing on a dial to 10 kg that prints every number. */
const readNumbered = (story: string, things: readonly Weighed[]) => (rng: Rng) => {
  const { item, kg: weights } = pick(rng, things);
  const kg = pick(rng, weights);
  const step = numberStep(ref('askKg', { item }), kg);
  return question(1, ref(story, { name: pickName(rng), item }), [step], onDial(item, kg, 10));
};

/** Wrong readings: a printed number beside the needle first, then ticks near it, all on the dial. */
function misreadings(rng: Rng, kg: number, max: number): Candidate<number>[] {
  const near = shuffle(rng, [kg - 2, kg - 1, kg + 1, kg + 2]).filter((n) => n <= max);
  return [pick(rng, printedBeside({ kg, max })), ...near].map((value) => ({
    value,
    misconception: value % numbersEvery(max) === 0 ? 'printed-number' : 'near-miss',
  }));
}

/** Tier 2: the needle stands between two printed numbers of a dial to 20 kg. */
const readBetween = (story: string, item: string) => (rng: Rng) => {
  const kg = pick(rng, unnumbered(...HEAVY));
  const step = qtyChoiceStep(rng, ref('askKg', { item }), kg, 'kg', misreadings(rng, kg, 20));
  return question(2, ref(story, { name: pickName(rng) }), [step], onDial(item, kg, 20));
};

function compare(rng: Rng): GeoItem {
  const [x, y] = shuffle(rng, pick(rng, PAIRS)) as [string, string];
  const { kg, told } = pick(rng, COMPARED);
  const more = kg - told;
  const wrong: Candidate<number>[] = [
    { value: kg, misconception: 'one-step-only' },
    { value: kg + told, misconception: 'added-not-subtracted' },
    { value: more + pick(rng, [1, -1]), misconception: 'near-miss' },
  ];
  const steps = [
    numberStep(ref('askKg', { item: x }), kg),
    qtyChoiceStep(rng, ref('askKgMore', { x, y }), more, 'kg', wrong),
  ];
  return question(2, ref('kgCompare', { x, y, n: told }), steps, onDial(x, kg, 20));
}

function fruitInBasket(rng: Rng): GeoItem {
  const { fruit, full } = pick(rng, BASKETS);
  const empty = pick(rng, [1, 2]);
  // More than a full hand basket really holds would not be believed.
  const kg = pick(rng, unnumbered(6, 17));
  const steps = [
    numberStep(ref('askKgBasket', { fruit }), kg),
    numberStep(ref('askKgFruit', { fruit }), kg - empty),
  ];
  return question(3, ref('kgBasket', { n: empty, fruit }), steps, onDial(full, kg, 20));
}

function childWithPet(rng: Rng): GeoItem {
  const name = pickName(rng);
  const { item, held, kg: weights } = pick(rng, PETS);
  const pet = pick(rng, weights);
  const between = kilograms(22, 35).filter((child) => (child + pet) % 5 !== 0);
  const alone = pick(rng, between);
  const steps = [
    numberStep(ref('askKgBoth', { name, item }), alone + pet),
    numberStep(ref('askKgPet', { item }), pet),
  ];
  return question(
    3,
    ref('kgHoldPet', { name, n: alone, item }),
    steps,
    onDial(held, alone + pet, 40),
  );
}

/** One list per tier, not the shared picker: that one would bring the easy dial back at tier 3. */
const FORMS: Readonly<Record<SkillTier, readonly ((rng: Rng) => GeoItem)[]>> = {
  1: [readNumbered('kgShop', SHOP_GOODS), readNumbered('kgChild', CHILD_CAN_LIFT)],
  2: [readBetween('kgDog', 'i:kgDog'), readBetween('kgSuitcase', 'i:kgSuitcase'), compare],
  3: [fruitInBasket, childWithPet],
};

export const measKgRead: GeoGenerator = (rng, tier) => pick(rng, FORMS[tier])(rng);
