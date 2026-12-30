// Fix the wrong final sound (stage 7, tier 3): the picture stands in the story and the
// buttons are whole words. One wrong button swaps the final c, t or p of the last
// syllable, the other drops its tone mark or writes the other of sắc and nặng. A final
// c, t or p only ever carries sắc or nặng, except the missing-mark button, which stands
// with no mark at all. Only rhymes the stage has taught stand on a wrong button, and a
// word missing either kind of wrong button is never asked here.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { STAGE_SOUNDS } from './stage-sounds';
import { joinSyllable } from './syllable';
import { choiceStep, pictured } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, isNameOfPicture, pickMostlyFresh, shuffled } from './viet-pick';
import { rhymeParts } from './viet-rhyme-groups';
import type { VietWord } from './words-types';

const hint = (key: string): PromptRef => ({ key });
const FINAL_SWAPS: Record<string, string[]> = { c: ['t', 'p'], t: ['c', 'p'], p: ['c', 't'] };

function errorsOf(
  stage: number,
  target: VietWord,
): { finalErrors: string[]; toneErrors: string[] } {
  const parts = target.word.split(' ');
  const last = parts.at(-1) as string;
  const head = headOf(last) as NonNullable<ReturnType<typeof headOf>>;
  const { vowel, final } = rhymeParts(head.rhyme);
  const learned = learnedBy(stage).rhymes;
  const withLast = (syllable: string): string => [...parts.slice(0, -1), syllable].join(' ');
  const clean = (word: string): boolean =>
    word !== target.word &&
    !isNameOfPicture(word, target) &&
    !word.split(' ').some((syllable) => isBlockedSyllable(syllable));
  return {
    finalErrors: (FINAL_SWAPS[final] ?? [])
      .filter((swap) => learned.has(`${vowel}${swap}`))
      .map((swap) => withLast(joinSyllable(head.initial, `${vowel}${swap}`, head.tone)))
      .filter(clean),
    toneErrors: [
      withLast(joinSyllable(head.initial, head.rhyme, 'ngang')),
      withLast(joinSyllable(head.initial, head.rhyme, head.tone === 'sac' ? 'nang' : 'sac')),
    ].filter(clean),
  };
}

export function fixFinal(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly VietWord[],
): VietItem {
  const targets = pictured(table).filter((entry) => {
    const last = entry.word.split(' ').at(-1) as string;
    const head = headOf(last);
    if (!head || !FINAL_SWAPS[rhymeParts(head.rhyme).final]) return false;
    if (head.tone !== 'sac' && head.tone !== 'nang') return false;
    const errors = errorsOf(stage, entry);
    return errors.finalErrors.length > 0 && errors.toneErrors.length > 0;
  });
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  const target = pickMostlyFresh(
    rng,
    targets,
    targets.filter((entry) =>
      entry.word.split(' ').some((part) => freshRhymes.has(headOf(part)?.rhyme ?? '')),
    ),
  );
  const errors = errorsOf(stage, target);
  const wrong = [
    shuffled(rng, errors.finalErrors)[0] as string,
    shuffled(rng, errors.toneErrors)[0] as string,
  ];
  const option = (word: string, correct: boolean): ChoiceOption => ({
    id: word,
    label: { key: 'word', params: { word } },
    correct,
  });
  return makeVietItem(
    stage,
    tier,
    'fix-final',
    target.word,
    { key: 'fixFinal' },
    choiceStep(
      rng,
      option(target.word, true),
      wrong.map((word) => option(word, false)),
    ),
    [hint('hintPicture'), hint('hintFixFinal')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}
