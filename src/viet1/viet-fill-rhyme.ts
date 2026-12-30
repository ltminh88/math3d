// Fill the missing rhyme (stages 5 and 8, tiers 2–3), written ahead of the real word
// table: the table comes in as a parameter. The picture and the first sound stand in the
// story ("b_"), the buttons are rhymes carrying their tone ("àn"), and a wrong rhyme
// joins to no blocked syllable and no other name of the picture. At least one wrong
// rhyme stands near the right one. Words with no first sound are never asked. From
// stage 9 a two-syllable pictured word stands too, when exactly one of its syllables
// carries a rhyme new to the stage: the blank stands in that syllable, the other
// syllable prints whole ("chìa kh_"), and a wrong rhyme joins to no other name of
// the picture.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { STAGE_SOUNDS } from './stage-sounds';
import { joinSyllable, soundTriple } from './syllable';
import { choiceStep, pictured } from './viet-forms';
import { nameableAlone } from './viet-hard-pictures';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, isNameOfPicture, pickMostlyFresh, shuffled } from './viet-pick';
import { nearRhymes } from './viet-rhyme-groups';
import type { VietWord } from './words-types';

const hint = (key: string): PromptRef => ({ key });

/** The clean wrong rhymes for a target: learned by the stage, joining soundly with its
 * first sound and tone to no blocked syllable and no name of the picture. */
interface Candidate {
  readonly target: VietWord;
  /** Which syllable carries the blank. */
  readonly at: number;
  readonly head: NonNullable<ReturnType<typeof headOf>>;
  readonly fresh: boolean;
}

function wrongRhymesOf(stage: number, candidate: Candidate): string[] {
  const { target, at, head } = candidate;
  const syllables = target.word.split(' ');
  return [...learnedBy(stage).rhymes].filter((rhyme) => {
    if (rhyme === head.rhyme) return false;
    if (!soundTriple(head.initial, rhyme, head.tone)) return false;
    const joined = joinSyllable(head.initial, rhyme, head.tone);
    if (isBlockedSyllable(joined)) return false;
    // The button prints the rhyme with its tone; that syllable must stand clean too.
    if (isBlockedSyllable(joinSyllable('', rhyme, head.tone))) return false;
    const whole = syllables.map((one, i) => (i === at ? joined : one)).join(' ');
    return !isNameOfPicture(whole, target);
  });
}

const READY = new WeakMap<readonly VietWord[], Map<number, Candidate[]>>();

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
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  let ready = byStage.get(stage);
  if (!ready) {
    const candidates: Candidate[] = [];
    for (const word of pictured(table)) {
      if (!nameableAlone(word.word)) continue;
      const syllables = word.word.split(' ');
      if (syllables.length === 1) {
        const head = headOf(word.word);
        if (head && head.initial !== '')
          candidates.push({ target: word, at: 0, head, fresh: freshRhymes.has(head.rhyme) });
      } else if (stage >= 9 && syllables.length === 2) {
        const heads = syllables.map((one) => headOf(one));
        const freshAt = heads.flatMap((head, at) =>
          head && freshRhymes.has(head.rhyme) ? [at] : [],
        );
        if (freshAt.length !== 1) continue;
        const at = freshAt[0] as number;
        const head = heads[at];
        if (head && head.initial !== '') candidates.push({ target: word, at, head, fresh: true });
      }
    }
    ready = candidates.filter((candidate) => {
      // The right button prints the rhyme with its tone; it must stand clean alone.
      if (isBlockedSyllable(joinSyllable('', candidate.head.rhyme, candidate.head.tone)))
        return false;
      const wrong = wrongRhymesOf(stage, candidate);
      return wrong.length >= 2 && wrong.some((rhyme) => nearRhymes(candidate.head.rhyme, rhyme));
    });
    byStage.set(stage, ready);
  }
  const candidate = pickMostlyFresh(
    rng,
    ready,
    ready.filter((one) => one.fresh),
  );
  const { target, at, head } = candidate;
  const clean = wrongRhymesOf(stage, candidate);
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
    {
      key: 'fillRhyme',
      params: {
        blank: target.word
          .split(' ')
          .map((one, i) => (i === at ? `${head.initial}_` : one))
          .join(' '),
      },
    },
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
