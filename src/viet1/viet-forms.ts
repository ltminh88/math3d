// The harder kinds of question: building and splitting a syllable with cards, filling the
// first sound, choosing the right spelling, finding a sound, true-or-false and ordering cards.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { joinSyllable, soundTriple, TONES, type Tone } from './syllable';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, pick, pickTarget, shuffled } from './viet-pick';
import { type VietWord, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });
export const PICTURE_HINTS: VietItem['hints'] = [hint('hintPicture'), hint('hintSpell')];
export const READ_HINTS: VietItem['hints'] = [hint('hintRead'), hint('hintSpell')];
export const single = (words: readonly VietWord[]): VietWord[] =>
  words.filter((word) => !word.word.includes(' '));
export const pictured = (words: readonly VietWord[]): VietWord[] =>
  words.filter((word) => word.picture);

export function choiceStep(
  rng: Rng,
  right: ChoiceOption,
  wrong: ChoiceOption[],
): VietItem['steps'] {
  return [{ kind: 'choice', prompt: { key: '' }, options: shuffled(rng, [right, ...wrong]) }];
}

export const wordOption = (word: string, correct: boolean): ChoiceOption => ({
  id: word,
  label: { key: 'word', params: { word } },
  correct,
});
export const pictureOption = (word: VietWord, correct: boolean): ChoiceOption => ({
  id: word.word,
  label: { key: 'picture', params: { picture: word.picture ?? '', word: word.word } },
  correct,
});

/** Cards for building or splitting: the right parts among near ones, no card joining to a
 * blocked syllable with any other card. */
function buildStep(rng: Rng, stage: number, word: string): VietItem['steps'] {
  const head = headOf(word) as NonNullable<ReturnType<typeof headOf>>;
  const known = learnedBy(stage);
  const initials = [...known.initials].filter((initial) => initial !== '');
  const rhymes = [...known.rhymes];
  const clean = (initialsTry: string[], rhymesTry: string[], tonesTry: Tone[]): boolean =>
    initialsTry.every((initial) =>
      rhymesTry.every((rhyme) =>
        tonesTry.every((tone) => !isBlockedSyllable(joinSyllable(initial, rhyme, tone))),
      ),
    );
  const drawCards = (right: string, all: string[], others: (v: string) => boolean): string[] => {
    const cards = [right];
    for (const value of shuffled(
      rng,
      all.filter((v) => v !== right),
    ))
      if (cards.length < 3 && others(value)) cards.push(value);
    return shuffled(rng, cards);
  };
  let tones = drawCards(head.tone, [...TONES], () => true) as Tone[];
  let rhymeCards = drawCards(head.rhyme, rhymes, (rhyme) => clean([head.initial], [rhyme], tones));
  const initialCards = drawCards(head.initial, initials, (initial) =>
    clean([initial], rhymeCards, tones),
  );
  if (!clean(initialCards, rhymeCards, tones)) {
    tones = [head.tone];
    rhymeCards = [head.rhyme];
  }
  return [
    {
      kind: 'build-syllable',
      prompt: { key: '' },
      initial: head.initial,
      rhyme: head.rhyme,
      tone: head.tone,
      initials: initialCards,
      rhymes: rhymeCards,
      tones,
    },
  ];
}

export function build(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(single(wordsUpTo(Math.min(stage, 3)))).filter(
    (word) => headOf(word.word)?.initial !== '',
  );
  const target = pick(rng, pool);
  return makeVietItem(
    stage,
    tier,
    'build',
    target.word,
    { key: 'build' },
    buildStep(rng, stage, target.word),
    PICTURE_HINTS,
    { picture: target.picture },
  );
}

export function split(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(Math.min(stage, 3))).filter(
    (word) => !word.picture && headOf(word.word)?.initial !== '',
  );
  const target = pick(rng, pool);
  return makeVietItem(
    stage,
    tier,
    'split',
    target.word,
    { key: 'split', params: { word: target.word } },
    buildStep(rng, stage, target.word),
    READ_HINTS,
    {},
  );
}

export function fillInitial(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(stage));
  const targets = pictured(pool).filter((word) => headOf(word.word)?.initial !== '');
  const target = pickTarget(rng, targets, pool, 2);
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  // A wrong first sound begins a table word and joins soundly with this rhyme, so the
  // syllable it would make stands near the answer, sharing its rhyme.
  const wrongInitials = [...learnedBy(stage).initials].filter(
    (initial) =>
      initial &&
      initial !== head.initial &&
      soundTriple(initial, head.rhyme, head.tone) &&
      !isBlockedSyllable(joinSyllable(initial, head.rhyme, head.tone)),
  );
  const wrong = shuffled(rng, wrongInitials).slice(0, 2);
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
    ),
    PICTURE_HINTS,
    { picture: target.picture },
  );
}

const SPELLING_SWAPS: readonly (readonly [string, string])[] = [
  ['gh', 'g'],
  ['ngh', 'ng'],
  ['k', 'c'],
  ['c', 'k'],
  ['g', 'gh'],
  ['ng', 'ngh'],
  ['gi', 'd'],
];

export function fixSpelling(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(single(wordsUpTo(stage))).filter((word) => {
    const head = headOf(word.word);
    return head && SPELLING_SWAPS.some(([from]) => head.initial === from);
  });
  const target = pick(rng, pool);
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  const swap = SPELLING_SWAPS.find(([from]) => from === head.initial) as readonly [string, string];
  const ruleWrong = joinSyllable(swap[1], head.rhyme, head.tone);
  const toneWrong = joinSyllable(
    head.initial,
    head.rhyme,
    pick(
      rng,
      TONES.filter((tone) => tone !== head.tone),
    ),
  );
  return makeVietItem(
    stage,
    tier,
    'fix-spelling',
    target.word,
    { key: 'fixSpelling' },
    choiceStep(rng, wordOption(target.word, true), [
      wordOption(ruleWrong, false),
      wordOption(toneWrong, false),
    ]),
    PICTURE_HINTS,
    { picture: target.picture },
  );
}
