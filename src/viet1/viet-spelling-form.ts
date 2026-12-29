// Choosing the right spelling: the wrong buttons are the spelling slip a child really
// makes (c for k, g for gh, d for gi) and a tone slip, neither of them a blocked syllable
// by spelling or by sound, and neither another name of the picture.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { CONFUSABLE_TONES } from './same-sound';
import { joinSyllable, TONES } from './syllable';
import { choiceStep, pictured, single, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, pick } from './viet-pick';
import { wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });

const SPELLING_SWAPS: readonly (readonly [string, string])[] = [
  ['gh', 'g'],
  ['ngh', 'ng'],
  ['k', 'c'],
  ['c', 'k'],
  ['g', 'gh'],
  ['ng', 'ngh'],
  ['gi', 'd'],
  ['d', 'gi'],
];

export function fixSpelling(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(single(wordsUpTo(stage))).filter((word) => {
    const head = headOf(word.word);
    if (!head) return false;
    const swap = SPELLING_SWAPS.find(([from]) => head.initial === from);
    if (!swap) return false;
    // Both wrong buttons stand clean: the spelling slip and a tone slip are neither a
    // blocked syllable (by spelling or by sound) nor another name of the picture.
    const ruleWrong = joinSyllable(swap[1], head.rhyme, head.tone);
    if (isBlockedSyllable(ruleWrong) || word.alsoCalled?.includes(ruleWrong)) return false;
    return TONES.some((tone) => {
      if (tone === head.tone) return false;
      const toneWrong = joinSyllable(head.initial, head.rhyme, tone);
      return !isBlockedSyllable(toneWrong) && !word.alsoCalled?.includes(toneWrong);
    });
  });
  const target = pick(rng, pool);
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  const swap = SPELLING_SWAPS.find(([from]) => from === head.initial) as readonly [string, string];
  const ruleWrong = joinSyllable(swap[1], head.rhyme, head.tone);
  const cleanTones = TONES.filter((tone) => {
    if (tone === head.tone) return false;
    const toneWrong = joinSyllable(head.initial, head.rhyme, tone);
    return !isBlockedSyllable(toneWrong) && !target.alsoCalled?.includes(toneWrong);
  });
  const confusableTones = cleanTones.filter(
    (tone) => CONFUSABLE_TONES.includes(head.tone) && CONFUSABLE_TONES.includes(tone),
  );
  const toneWrong = joinSyllable(
    head.initial,
    head.rhyme,
    pick(rng, confusableTones.length ? confusableTones : cleanTones),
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
    [
      hint('hintPicture'),
      hint(head.initial === 'gi' || head.initial === 'd' ? 'hintSpellingGi' : 'hintSpellingRule'),
    ],
    { pictures: target.picture ? [target.picture] : [] },
  );
}
