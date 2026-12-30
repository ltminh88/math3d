// Fill the missing last syllable (stage 7, tiers 2–3): the picture and the first syllable
// stand in the story ("xe _"), the buttons are syllables. Wrong buttons stand near the
// right one — a near rhyme, a wrong tone, or a wrong final sound — and joining one to the
// first syllable makes no other name of the picture. At least half the questions end in
// c, t or p, so targets ending so are drawn most of the time.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { STAGE_SOUNDS } from './stage-sounds';
import { joinSyllable, TONES, type Tone } from './syllable';
import { choiceStep, pictured } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, isNameOfPicture, pickMostlyFresh, shuffled } from './viet-pick';
import { nearRhymes, rhymeParts } from './viet-rhyme-groups';
import type { VietWord } from './words-types';

const hint = (key: string): PromptRef => ({ key });
const FINAL_SWAPS: Record<string, string[]> = { c: ['t', 'p'], t: ['c', 'p'], p: ['c', 't'] };

/** Wrong last syllables for a target: near rhyme, wrong tone, wrong final sound. */
function wrongSyllablesOf(target: VietWord, learned: readonly string[]): string[] {
  const [first, last] = target.word.split(' ') as [string, string];
  const head = headOf(last) as NonNullable<ReturnType<typeof headOf>>;
  const wrong = new Set<string>();
  const add = (syllable: string): void => {
    if (syllable === last || isBlockedSyllable(syllable)) return;
    if (isNameOfPicture(`${first} ${syllable}`, target)) return;
    wrong.add(syllable);
  };
  // A wrong tone on the same syllable; a final c, t or p keeps sắc or nặng, or no mark.
  for (const tone of TONES) {
    if (tone === head.tone) continue;
    const { final } = rhymeParts(head.rhyme);
    if ('ctp'.includes(final) && final && !['sac', 'nang', 'ngang'].includes(tone)) continue;
    add(joinSyllable(head.initial, head.rhyme, tone as Tone));
  }
  // A near rhyme with the same first sound and tone.
  for (const rhyme of learned) {
    if (!nearRhymes(head.rhyme, rhyme)) continue;
    const { final } = rhymeParts(rhyme);
    if ('ctp'.includes(final) && final && !['sac', 'nang'].includes(head.tone)) continue;
    add(joinSyllable(head.initial, rhyme, head.tone));
  }
  // A wrong final sound c, t or p on the same vowel.
  const { vowel, final } = rhymeParts(head.rhyme);
  for (const swap of FINAL_SWAPS[final] ?? [])
    add(joinSyllable(head.initial, `${vowel}${swap}`, head.tone));
  return [...wrong];
}

const WRONG_CACHE = new WeakMap<VietWord, Map<string, string[]>>();

function wrongCached(target: VietWord, learned: readonly string[]): string[] {
  let byKey = WRONG_CACHE.get(target);
  if (!byKey) {
    byKey = new Map();
    WRONG_CACHE.set(target, byKey);
  }
  const key = learned.join(' ');
  let wrong = byKey.get(key);
  if (!wrong) {
    wrong = wrongSyllablesOf(target, learned);
    byKey.set(key, wrong);
  }
  return wrong;
}

export function fillLast(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly VietWord[],
  learnedRhymes: readonly string[],
): VietItem {
  const targets = pictured(table).filter(
    (entry) =>
      entry.word.split(' ').length === 2 &&
      !entry.word.split(' ').some((part) => isBlockedSyllable(part)) &&
      wrongCached(entry, learnedRhymes).length >= 2,
  );
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  const fresh = targets.filter((entry) =>
    entry.word.split(' ').some((part) => freshRhymes.has(headOf(part)?.rhyme ?? '')),
  );
  const freshFirst = targets.filter((entry) =>
    freshRhymes.has(headOf(entry.word.split(' ')[0] as string)?.rhyme ?? ''),
  );
  const endsCtp = (entry: VietWord): boolean => {
    const last = entry.word.split(' ')[1] as string;
    const final = rhymeParts(headOf(last)?.rhyme ?? '').final;
    return final !== '' && 'ctp'.includes(final);
  };
  // Most targets end in c, t or p; the rest keep the stage's new rhymes in front.
  const pool = rng() < 0.65 ? targets.filter(endsCtp) : targets;
  const inPool = (entry: VietWord): boolean => (pool.length ? pool : targets).includes(entry);
  const target = pickMostlyFresh(rng, pool.length ? pool : targets, [
    ...freshFirst.filter(inPool),
    ...fresh.filter(inPool),
  ]);
  const [first, last] = target.word.split(' ') as [string, string];
  const wrong = shuffled(rng, wrongCached(target, learnedRhymes)).slice(0, 2);
  const option = (word: string, correct: boolean): ChoiceOption => ({
    id: word,
    label: { key: 'word', params: { word } },
    correct,
  });
  return makeVietItem(
    stage,
    tier,
    'fill-last',
    target.word,
    { key: 'fillLast', params: { blank: `${first} _` } },
    choiceStep(
      rng,
      option(last, true),
      wrong.map((word) => option(word, false)),
      target.word,
    ),
    [hint('hintPicture'), hint('hintFillLast')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}
