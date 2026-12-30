// The harder kinds of question: building and splitting a syllable with cards, filling the
// first sound, and choosing the right spelling. Wrong buttons are the slips a child really
// makes — a sound easily mixed up, a spelling rule half remembered — never a sound read
// the same as the right one, and never a blocked syllable.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy, rhymesOfStages } from './learning-order';
import { CONFUSABLE_INITIALS, confusablesOf, soundsAlike } from './same-sound';
import { joinSyllable, soundTriple } from './syllable';
import { buildStep } from './viet-build-step';
import { nameableAlone } from './viet-hard-pictures';
import { makeVietItem, type VietHints, type VietItem } from './viet-item';
import { headOf, isNameOfPicture, pick, pickMostlyFresh, pickTarget, shuffled } from './viet-pick';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });
export const PICTURE_HINTS: VietHints = [hint('hintPicture'), hint('hintSpell')];
export const READ_HINTS: VietHints = [hint('hintRead'), hint('hintSpell')];
export const single = (words: readonly VietWord[]): VietWord[] =>
  words.filter((word) => !word.word.includes(' '));
export const pictured = (words: readonly VietWord[]): VietWord[] =>
  words.filter((word) => word.picture);

export function choiceStep(
  rng: Rng,
  right: ChoiceOption,
  wrong: ChoiceOption[],
  solved?: string | PromptRef,
  prompt: PromptRef = { key: '' },
): VietItem['steps'] {
  return [
    {
      kind: 'choice',
      prompt,
      options: shuffled(rng, [right, ...wrong]),
      ...(solved
        ? {
            solved: typeof solved === 'string' ? { key: 'word', params: { word: solved } } : solved,
          }
        : {}),
    },
  ];
}

export const wordOption = (word: string, correct: boolean): ChoiceOption => ({
  id: word,
  label: { key: 'word', params: { word } },
  correct,
});
/** A picture button: the drawing is the picture, the label is the word it names. */
export const pictureOption = (word: VietWord, correct: boolean): ChoiceOption => ({
  id: word.word,
  label: { key: 'word', params: { word: word.word } },
  drawing: `picture:${word.picture ?? ''}`,
  correct,
});

/** A target with a clean set of build cards; a word with none stands outside the pool. */
function buildableTarget(
  rng: Rng,
  stage: number,
  pool: VietWord[],
  fresh: VietWord[],
): { target: VietWord; steps: VietItem['steps'] } {
  for (let tries = 0; tries < 100; tries++) {
    const target = pickMostlyFresh(rng, pool, fresh);
    try {
      return { target, steps: buildStep(rng, stage, target.word, target.alsoCalled) };
    } catch {
      // No clean cards for this word at this stage: draw another target.
    }
  }
  throw new Error(`no buildable word at stage ${stage}`);
}

export function build(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly VietWord[] = wordsUpTo(stage),
): VietItem {
  const pool = pictured(single(table)).filter(
    (word) =>
      nameableAlone(word.word) &&
      headOf(word.word)?.initial !== '' &&
      (stage !== 7 || 'ctp'.includes((headOf(word.word)?.rhyme ?? '').slice(-1))) &&
      // Stage 18 builds a word carrying a rhyme of stages 9–12.
      (stage !== 18 || rhymesOfStages(9, 12).has(headOf(word.word)?.rhyme ?? '')),
  );
  const fresh = pool.filter((word) => (WORDS_BY_STAGE[stage] ?? []).includes(word));
  const { target, steps } = buildableTarget(rng, stage, pool, fresh);
  return makeVietItem(
    stage,
    tier,
    'build',
    target.word,
    { key: 'build' },
    steps,
    [hint('hintNamePictureCards'), hint('hintSpell')],
    {
      pictures: target.picture ? [target.picture] : [],
    },
  );
}

export function split(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(stage)).filter(
    (word) => !word.picture && headOf(word.word)?.initial !== '',
  );
  const fresh = pool.filter((word) => (WORDS_BY_STAGE[stage] ?? []).includes(word));
  const { target, steps } = buildableTarget(rng, stage, pool, fresh);
  return makeVietItem(
    stage,
    tier,
    'split',
    target.word,
    { key: 'split', params: { word: target.word } },
    steps,
    READ_HINTS,
    {},
  );
}

export function fillInitial(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(stage));
  const targets = pictured(pool).filter(
    (word) => nameableAlone(word.word) && headOf(word.word)?.initial !== '',
  );
  // A wrong first sound joins soundly with this rhyme, sounds different from the right one
  // in every region, and joins to no blocked syllable and no name of the picture, nor one
  // read aloud the same as a name.
  const wrongInitialsOf = (target: VietWord): string[] => {
    const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
    return [...learnedBy(stage).initials].filter((initial) => {
      if (!initial || initial === head.initial || soundsAlike(head.initial, initial)) return false;
      const joined = joinSyllable(initial, head.rhyme, head.tone);
      return (
        soundTriple(initial, head.rhyme, head.tone) &&
        !isBlockedSyllable(joined) &&
        !isNameOfPicture(joined, target)
      );
    });
  };
  const confusablesOfTarget = (target: VietWord): string[] => {
    const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
    const eligible = new Set(wrongInitialsOf(target));
    return confusablesOf(CONFUSABLE_INITIALS, head.initial, learnedBy(stage).initials).filter(
      (initial) => eligible.has(initial),
    );
  };
  let target = pickTarget(rng, targets, pool, 2);
  for (let tries = 0; tries < 100; tries++) {
    const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
    const needsConfusable =
      confusablesOf(CONFUSABLE_INITIALS, head.initial, learnedBy(stage).initials).length > 0;
    if (
      wrongInitialsOf(target).length >= 2 &&
      (!needsConfusable || confusablesOfTarget(target).length)
    )
      break;
    target = pickTarget(rng, targets, pool, 2);
  }
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  const wrong: string[] = [];
  const confusables = confusablesOfTarget(target);
  if (confusables.length) wrong.push(pick(rng, confusables));
  for (const initial of shuffled(
    rng,
    wrongInitialsOf(target).filter((one) => !wrong.includes(one)),
  )) {
    if (wrong.length >= 2) break;
    wrong.push(initial);
  }
  const option = (initial: string, correct: boolean): ChoiceOption => ({
    id: initial,
    label: { key: 'initial', params: { initial } },
    correct,
  });
  return makeVietItem(
    stage,
    tier,
    'fill-initial',
    target.word,
    {
      key: 'fillInitial',
      params: { blank: `_${joinSyllable('', head.rhyme, head.tone)}` },
    },
    choiceStep(
      rng,
      option(head.initial, true),
      wrong.map((i) => option(i, false)),
      target.word,
    ),
    [hint('hintPicture'), hint('hintFillInitial')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}
