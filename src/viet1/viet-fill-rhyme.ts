// Fill the missing rhyme (stages 5 and 8, tiers 2–3), written ahead of the real word
// table: the table comes in as a parameter. The picture and the first sound stand in the
// story ("b_"), the buttons are rhymes carrying their tone ("àn"), and a wrong rhyme
// joins to no blocked syllable and no other name of the picture. At least one wrong
// rhyme stands near the right one. Words with no first sound are never asked.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { STAGE_SOUNDS } from './stage-sounds';
import { joinSyllable, soundTriple } from './syllable';
import { choiceStep, pictured, single } from './viet-forms';
import { nameableAlone } from './viet-hard-pictures';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, isNameOfPicture, pickMostlyFresh, shuffled } from './viet-pick';
import { nearRhymes } from './viet-rhyme-groups';
import type { VietWord } from './words-types';

const hint = (key: string): PromptRef => ({ key });

/** The clean wrong rhymes for a target: learned by the stage, joining soundly with its
 * first sound and tone to no blocked syllable and no name of the picture. */
function wrongRhymesOf(stage: number, target: VietWord): string[] {
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  return [...learnedBy(stage).rhymes].filter((rhyme) => {
    if (rhyme === head.rhyme) return false;
    if (!soundTriple(head.initial, rhyme, head.tone)) return false;
    const joined = joinSyllable(head.initial, rhyme, head.tone);
    return !isBlockedSyllable(joined) && !isNameOfPicture(joined, target);
  });
}

const READY = new WeakMap<readonly VietWord[], Map<number, VietWord[]>>();

export function fillRhyme(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly VietWord[],
): VietItem {
  let byStage = READY.get(table);
  if (!byStage) {
    byStage = new Map();
    READY.set(table, byStage);
  }
  let ready = byStage.get(stage);
  if (!ready) {
    const targets = pictured(single(table)).filter(
      (word) => nameableAlone(word.word) && headOf(word.word)?.initial !== '',
    );
    ready = targets.filter((target) => {
      const wrong = wrongRhymesOf(stage, target);
      const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
      return wrong.length >= 2 && wrong.some((rhyme) => nearRhymes(head.rhyme, rhyme));
    });
    byStage.set(stage, ready);
  }
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  const target = pickMostlyFresh(
    rng,
    ready,
    ready.filter((word) => freshRhymes.has(headOf(word.word)?.rhyme ?? '')),
  );
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  const clean = wrongRhymesOf(stage, target);
  const near = clean.filter((rhyme) => nearRhymes(head.rhyme, rhyme));
  // Both wrong rhymes stand near the right one when the stage has two such rhymes.
  const wrong = shuffled(rng, near).slice(0, 2);
  for (const rhyme of shuffled(
    rng,
    clean.filter((one) => !wrong.includes(one)),
  )) {
    if (wrong.length >= 2) break;
    wrong.push(rhyme);
  }
  const option = (rhyme: string, correct: boolean): ChoiceOption => ({
    id: rhyme,
    label: { key: 'word', params: { word: joinSyllable('', rhyme, head.tone) } },
    correct,
  });
  return makeVietItem(
    stage,
    tier,
    'fill-rhyme',
    target.word,
    { key: 'fillRhyme', params: { blank: `${head.initial}_` } },
    choiceStep(
      rng,
      option(head.rhyme, true),
      wrong.map((rhyme) => option(rhyme, false)),
      target.word,
    ),
    [hint('hintPicture'), hint('hintFillRhyme')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}
