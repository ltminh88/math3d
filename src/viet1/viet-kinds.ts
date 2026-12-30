// Which forms of question stand at each stage and tier: the stage's own forms at least
// half the time, the rest review of earlier ways. Listening forms stand only with a
// Vietnamese voice.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { learnedBy } from './learning-order';
import { fillLast } from './viet-fill-last';
import { fillRhyme } from './viet-fill-rhyme';
import { find, order, trueFalse } from './viet-find-forms';
import { fixFinal } from './viet-fix-final';
import { build, fillInitial, split } from './viet-forms';
import type { VietItem } from './viet-item';
import { kindsFor9To12 } from './viet-kinds-9-12';
import { kindsFor13To16 } from './viet-kinds-13-16';
import { kindsFor17To20 } from './viet-kinds-17-20';
import { kindsFor21To24 } from './viet-kinds-21-24';
import { listenWord } from './viet-listen-word';
import { matchRhymePicture, matchWordPicture } from './viet-match-form';
import { orderWord } from './viet-order-word';
import type { DrawStage } from './viet-review';
import { fixSpelling } from './viet-spelling-form';
import { wordsUpTo } from './words';

export type VietGenerator = (rng: Rng, stage: number, tier: SkillTier) => VietItem;

export interface PictureForms {
  pictureWord: VietGenerator;
  pictureWordTone: VietGenerator;
  wordPicture: VietGenerator;
  listenPicture: VietGenerator;
}

export function kindsFor(
  stage: number,
  tier: SkillTier,
  voice: boolean,
  forms: PictureForms,
  drawStage?: DrawStage,
): VietGenerator[] {
  const { pictureWord, pictureWordTone, wordPicture, listenPicture } = forms;
  if (stage >= 21 && stage <= 24) return kindsFor21To24(stage, tier, voice, undefined, drawStage);
  if (stage >= 17 && stage <= 20) return kindsFor17To20(stage, tier, voice);
  if (stage >= 13 && stage <= 16) return kindsFor13To16(stage, tier, voice);
  if (stage >= 9) return kindsFor9To12(stage, tier, voice, forms);
  if (stage === 8) {
    const table = wordsUpTo(8);
    if (tier === 1) return [trueFalse, trueFalse, pictureWord, wordPicture];
    if (tier === 2)
      return [
        (rng, s, t) => fillRhyme(rng, s, t, table),
        (rng, s, t) => fillRhyme(rng, s, t, table),
        build,
      ];
    return [
      trueFalse,
      (rng, s, t) => fillRhyme(rng, s, t, table),
      split,
      (rng, s, t) => find(rng, s, t, 'find-rhyme'),
    ];
  }
  if (stage === 7) {
    const table = wordsUpTo(7);
    const rhymes = [...learnedBy(7).rhymes];
    if (tier === 1) {
      const kinds: VietGenerator[] = [pictureWord, wordPicture];
      if (voice) kinds.push(listenPicture, listenPicture);
      return kinds;
    }
    if (tier === 2)
      return [
        (rng, s, t) => fillLast(rng, s, t, table, rhymes),
        (rng, s, t) => fillLast(rng, s, t, table, rhymes),
        build,
      ];
    return [
      (rng, s, t) => fillLast(rng, s, t, table, rhymes),
      (rng, s, t) => fixFinal(rng, s, t, table),
      split,
    ];
  }
  if (stage === 6) {
    const table = wordsUpTo(6);
    if (tier === 1) return [matchRhymePicture, matchRhymePicture, pictureWord, wordPicture];
    if (tier === 2)
      return [
        (rng, s, t) => orderWord(rng, s, t, table),
        (rng, s, t) => orderWord(rng, s, t, table),
        pictureWordTone,
      ];
    return [
      matchRhymePicture,
      (rng, s, t) => orderWord(rng, s, t, table),
      (rng, s, t) => find(rng, s, t, 'find-rhyme'),
    ];
  }
  if (stage === 5) {
    // The stage's own forms stand at least half the time; the rest review known ways.
    const table = wordsUpTo(5);
    if (tier === 1) {
      const kinds: VietGenerator[] = [pictureWord, wordPicture];
      if (voice)
        kinds.push(
          (rng, s, t) => listenWord(rng, s, t, table),
          (rng, s, t) => listenWord(rng, s, t, table),
        );
      return kinds;
    }
    if (tier === 2)
      return [
        (rng, s, t) => fillRhyme(rng, s, t, table),
        (rng, s, t) => fillRhyme(rng, s, t, table),
        build,
      ];
    return [
      (rng, s, t) => fillRhyme(rng, s, t, table),
      (rng, s, t) => fillRhyme(rng, s, t, table),
      split,
      (rng, s, t) => find(rng, s, t, 'find-rhyme'),
    ];
  }
  if (tier === 1) {
    if (stage === 4) return [wordPicture, trueFalse];
    const kinds = [pictureWord, wordPicture];
    if (stage === 2) kinds.push(matchWordPicture);
    if (stage === 2 && voice) kinds.push(listenPicture);
    return kinds;
  }
  if (tier === 2) {
    if (stage === 4) return [build, split, order];
    const kinds = [pictureWordTone, build, split];
    if (stage === 2) kinds.push(fillInitial);
    if (stage === 3) kinds.push(fixSpelling);
    return kinds;
  }
  const kinds: VietGenerator[] = [
    (rng, s, t) => find(rng, s, t, 'find-initial'),
    (rng, s, t) => find(rng, s, t, 'find-rhyme'),
    (rng, s, t) => find(rng, s, t, 'find-tone'),
    split,
  ];
  if (stage === 2) kinds.push(fillInitial);
  if (stage === 3) kinds.push(fixSpelling);
  if (stage === 4) kinds.push(order, trueFalse);
  return kinds;
}
