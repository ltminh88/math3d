// Hear a word, choose its syllable (stage 5, tier 1), written ahead of the real word
// table: the table comes in as a parameter, so wiring the real one later only means
// passing it. The three buttons' vowels stand in three different groups, and no button
// is read the same as another in any region — the child answers by ear alone.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { soundsAlike } from './same-sound';
import { STAGE_SOUNDS } from './stage-sounds';
import { choiceStep, single, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, liesInside, pickMostlyFresh, shuffled, soundAlike } from './viet-pick';
import { rhymesReadAlike, vowelGroupOf } from './viet-rhyme-groups';
import type { VietWord } from './words-types';

const hint = (key: string): PromptRef => ({ key });

/** A wrong button beside the heard word: another vowel group, never read the same as the
 * heard word or as a name of its picture, and neither word lies whole inside the other. */
function besideByEar(target: VietWord, other: VietWord): boolean {
  if (other.word === target.word) return false;
  const heard = headOf(target.word);
  const button = headOf(other.word);
  if (!heard || !button) return false;
  if (vowelGroupOf(heard.rhyme) === vowelGroupOf(button.rhyme)) return false;
  if (rhymesReadAlike(heard.rhyme, button.rhyme)) return false;
  if (soundsAlike(heard.initial, button.initial) && heard.rhyme === button.rhyme) return false;
  const names = [target.word, ...(target.alsoCalled ?? [])];
  const otherNames = [other.word, ...(other.alsoCalled ?? [])];
  if (names.some((name) => otherNames.some((one) => soundAlike(name, one)))) return false;
  if (target.alsoCalled?.includes(other.word) || other.alsoCalled?.includes(target.word))
    return false;
  if (liesInside(target.word, other.word) || liesInside(other.word, target.word)) return false;
  return !(target.picture && other.picture === target.picture);
}

const READY = new WeakMap<readonly VietWord[], VietWord[]>();

export function listenWord(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly VietWord[],
): VietItem {
  const pool = single(table);
  let ready = READY.get(table);
  if (!ready) {
    ready = pool.filter((target) => pool.filter((other) => besideByEar(target, other)).length >= 2);
    READY.set(table, ready);
  }
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  const target = pickMostlyFresh(
    rng,
    ready,
    ready.filter((word) => freshRhymes.has(headOf(word.word)?.rhyme ?? '')),
  );
  const wrong: VietWord[] = [];
  for (const other of shuffled(
    rng,
    pool.filter((one) => besideByEar(target, one)),
  )) {
    if (wrong.length >= 2) break;
    // The two wrong buttons also stand in different vowel groups from each other.
    const group = vowelGroupOf(headOf(other.word)?.rhyme ?? '');
    if (wrong.some((one) => vowelGroupOf(headOf(one.word)?.rhyme ?? '') === group)) continue;
    if (wrong.some((one) => soundAlike(one.word, other.word))) continue;
    wrong.push(other);
  }
  return makeVietItem(
    stage,
    tier,
    'listen-word',
    target.word,
    { key: 'listenWord' },
    choiceStep(
      rng,
      wordOption(target.word, true),
      wrong.map((one) => wordOption(one.word, false)),
      target.word,
    ),
    [hint('hintListen'), hint('hintListenButtons')],
    { spoken: target.word, needsVoice: true },
  );
}
