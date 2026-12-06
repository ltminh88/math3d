// Chance bag generator (split from chance-generators.ts, M2 — no behavior change).
// The shared chance helpers live here too; chance-generators.ts imports them back
// for the die generator.
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { Candidate } from '../reasoning/reasoning-distractors';
import { ref } from '../reasoning/reasoning-distractors';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  bagScene,
  type ChanceVerdict,
  chanceLabel,
  colourParam,
  dataSceneItem,
  labelChoiceStep,
} from './data-distractors';
import { COLOURS, type Colour } from './data-ranges';
import type { DataGenerator } from './data-scene-types';

/** The two wrong chance answers for a correct verdict, each with its own tag. */
export function chanceDistractors(verdict: ChanceVerdict): Candidate<PromptRef>[] {
  const tag = (v: ChanceVerdict): string => {
    if (verdict === 'certain')
      return v === 'possible' ? 'possible-when-certain' : 'impossible-when-certain';
    if (verdict === 'possible')
      return v === 'certain' ? 'certain-when-possible' : 'impossible-when-possible';
    return v === 'certain' ? 'certain-when-impossible' : 'possible-when-impossible';
  };
  return (['certain', 'possible', 'impossible'] as const)
    .filter((v) => v !== verdict)
    .map((v) => ({
      value: chanceLabel(v),
      misconception: tag(v) as Candidate<PromptRef>['misconception'],
    }));
}

export function chanceStep(rng: Rng, prompt: PromptRef, verdict: ChanceVerdict) {
  return labelChoiceStep(rng, prompt, chanceLabel(verdict), chanceDistractors(verdict));
}

/** One colour, drawn once (T1): certain when the bag is all that colour. */
/** M2: a second situation — coloured pencils in a pouch, not marbles in a bag. */
const BAG_FORMS: readonly FormOption<'bag' | 'pencil'>[] = [
  { form: 'bag', minTier: 1 },
  { form: 'pencil', minTier: 1 },
];

export const chanceBag: DataGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, BAG_FORMS);
  const storyKey = form === 'pencil' ? 'pencilStory' : 'bagStory';
  // R328 B5: the picture matches the story — the pouch holds pencils.
  const contents = form === 'pencil' ? 'pencil' : 'marble';
  const eventOne = form === 'pencil' ? 'pencilEventOne' : 'bagEventOne';
  const eventTwo = form === 'pencil' ? 'pencilEventTwo' : 'bagEventTwo';
  const eventMixed = form === 'pencil' ? 'pencilEventMixed' : 'bagEventMixed';
  if (tier === 1) {
    const colour = pick(rng, COLOURS);
    const branch = randInt(rng, 1, 3);
    let items: { colour: Colour; count: number }[];
    let verdict: ChanceVerdict;
    if (branch === 1) {
      items = [{ colour, count: randInt(rng, 6, 10) }];
      verdict = 'certain';
    } else if (branch === 2) {
      const other = pick(
        rng,
        COLOURS.filter((c) => c !== colour),
      );
      items = shuffle(rng, [
        { colour, count: randInt(rng, 4, 8) },
        { colour: other, count: randInt(rng, 1, 3) },
      ]);
      verdict = 'possible';
    } else {
      const present = pick(
        rng,
        COLOURS.filter((c) => c !== colour),
      );
      const other = pick(
        rng,
        COLOURS.filter((c) => c !== colour && c !== present),
      );
      items = shuffle(rng, [
        { colour: present, count: randInt(rng, 4, 8) },
        { colour: other, count: randInt(rng, 1, 3) },
      ]);
      verdict = 'impossible';
    }
    const count = items.find((b) => b.colour === colour)?.count ?? 0;
    const step = chanceStep(rng, ref(eventOne, { colour: colourParam(colour) }), verdict);
    return dataSceneItem('chance-bag', tier, ref(storyKey), [step], bagScene(items, 1, contents), [
      count,
    ]);
  }
  if (tier === 2) {
    const colour = pick(rng, COLOURS);
    const branch = randInt(rng, 1, 3);
    let items: { colour: Colour; count: number }[];
    let verdict: ChanceVerdict;
    if (branch === 1) {
      items = [{ colour, count: randInt(rng, 6, 10) }];
      verdict = 'certain';
    } else if (branch === 2) {
      const other = pick(
        rng,
        COLOURS.filter((c) => c !== colour),
      );
      items = shuffle(rng, [
        { colour, count: randInt(rng, 2, 8) },
        { colour: other, count: randInt(rng, 1, 3) },
      ]);
      verdict = 'possible';
    } else {
      const present = pick(
        rng,
        COLOURS.filter((c) => c !== colour),
      );
      const other = pick(
        rng,
        COLOURS.filter((c) => c !== colour && c !== present),
      );
      items = shuffle(rng, [
        { colour: present, count: randInt(rng, 4, 8) },
        { colour: other, count: 1 },
      ]);
      verdict = 'impossible';
    }
    const count = items.find((b) => b.colour === colour)?.count ?? 0;
    const step = chanceStep(rng, ref(eventTwo, { colour: colourParam(colour) }), verdict);
    return dataSceneItem('chance-bag', tier, ref(storyKey), [step], bagScene(items, 2, contents), [
      count,
    ]);
  }
  // T3: draw 2, one of each of two colours — certain only when the bag holds exactly
  // those two items; possible when both colours are in the bag; impossible when one
  // colour is missing.
  const [colour1, colour2] = shuffle(rng, [...COLOURS]).slice(0, 2) as [Colour, Colour];
  const branch = randInt(rng, 1, 4);
  let items: { colour: Colour; count: number }[];
  let verdict: ChanceVerdict;
  if (branch === 1) {
    items = [
      { colour: colour1, count: 1 },
      { colour: colour2, count: 1 },
    ];
    verdict = 'certain';
  } else if (branch <= 3) {
    const third = pick(
      rng,
      COLOURS.filter((c) => c !== colour1 && c !== colour2),
    );
    items = shuffle(rng, [
      { colour: colour1, count: randInt(rng, 2, 6) },
      { colour: colour2, count: randInt(rng, 2, 6) },
      { colour: third, count: randInt(rng, 1, 3) },
    ]);
    verdict = 'possible';
  } else {
    const third = pick(
      rng,
      COLOURS.filter((c) => c !== colour1 && c !== colour2),
    );
    items = shuffle(rng, [
      { colour: colour1, count: randInt(rng, 2, 6) },
      { colour: third, count: randInt(rng, 2, 6) },
    ]);
    verdict = 'impossible';
  }
  const count1 = items.find((b) => b.colour === colour1)?.count ?? 0;
  const count2 = items.find((b) => b.colour === colour2)?.count ?? 0;
  const step = chanceStep(
    rng,
    ref(eventMixed, { colour1: colourParam(colour1), colour2: colourParam(colour2) }),
    verdict,
  );
  return dataSceneItem('chance-bag', tier, ref(storyKey), [step], bagScene(items, 2, contents), [
    count1,
    count2,
  ]);
};
