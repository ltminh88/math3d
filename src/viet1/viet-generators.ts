// The question generators of stages 1–4: each kind of question drawn by seed and tier from the
// word table, like grade-1 maths. Wrong answers stand near the right one and come from the
// table; the speaker never reads the word the child must read.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { CONFUSABLE_TONES } from './same-sound';
import { isSoundSyllable, joinSyllable, TONES } from './syllable';
import { fillLast } from './viet-fill-last';
import { fillRhyme } from './viet-fill-rhyme';
import { find, order, trueFalse } from './viet-find-forms';
import { fixFinal } from './viet-fix-final';
import {
  build,
  choiceStep,
  fillInitial,
  PICTURE_HINTS,
  pictured,
  pictureOption,
  READ_HINTS,
  single,
  split,
  wordOption,
} from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { listenWord } from './viet-listen-word';
import { matchRhymePicture, matchWordPicture } from './viet-match-form';
import { orderWord } from './viet-order-word';
import { headOf, pick, pickTarget, shuffled, wrongWords } from './viet-pick';
import { fixSpelling } from './viet-spelling-form';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

export type { VietItem, VietKind } from './viet-item';

/** Stage 2 picture questions: at least half ask a word with a sound new to the stage. */
function pictureTarget(rng: Rng, stage: number, targets: VietWord[], pool: VietWord[]): VietWord {
  if (stage >= 5 && rng() < 0.8) {
    const fresh = targets.filter((word) => (WORDS_BY_STAGE[stage] ?? []).includes(word));
    if (fresh.length) return pickTarget(rng, fresh, pool, 2);
  }
  if (stage === 2 && rng() < 0.65) {
    const fresh = targets.filter((word) => (WORDS_BY_STAGE[2] ?? []).includes(word));
    if (fresh.length) return pickTarget(rng, fresh, pool, 2);
  }
  return pickTarget(rng, targets, pool, 2);
}

function pictureWord(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(stage));
  const target = pictureTarget(rng, stage, pictured(pool), pool);
  const wrong = wrongWords(rng, target, pool, 2);
  return makeVietItem(
    stage,
    tier,
    'picture-word',
    target.word,
    { key: 'pictureWord' },
    choiceStep(
      rng,
      wordOption(target.word, true),
      wrong.map((w) => wordOption(w.word, false)),
    ),
    PICTURE_HINTS,
    { pictures: target.picture ? [target.picture] : [] },
  );
}

function pictureWordTone(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(stage));
  const target = pictureTarget(rng, stage, pictured(pool), pool);
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  const cleanTones = TONES.filter((tone) => {
    const joined = joinSyllable(head.initial, head.rhyme, tone);
    return (
      tone !== head.tone &&
      isSoundSyllable(joined) &&
      !isBlockedSyllable(joined) &&
      !(target.alsoCalled?.includes(joined) ?? false)
    );
  });
  const confusable = cleanTones.filter(
    (tone) => CONFUSABLE_TONES.includes(head.tone) && CONFUSABLE_TONES.includes(tone),
  );
  const tones: typeof cleanTones = [];
  if (confusable.length) tones.push(pick(rng, confusable));
  for (const tone of shuffled(
    rng,
    cleanTones.filter((one) => !tones.includes(one)),
  )) {
    if (tones.length >= 2) break;
    tones.push(tone);
  }
  const wrong = tones.map((tone) => joinSyllable(head.initial, head.rhyme, tone));
  return makeVietItem(
    stage,
    tier,
    'picture-word-tone',
    target.word,
    { key: 'pictureWordTone' },
    choiceStep(
      rng,
      wordOption(target.word, true),
      wrong.map((w) => wordOption(w, false)),
    ),
    [{ key: 'hintPicture' }, { key: 'hintToneOnly' }],
    { pictures: target.picture ? [target.picture] : [] },
  );
}

function wordPicture(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(wordsUpTo(stage));
  const target = pictureTarget(rng, stage, pool, pool);
  const wrong = wrongWords(rng, target, pool, 2);
  return makeVietItem(
    stage,
    tier,
    'word-picture',
    target.word,
    { key: 'wordPicture', params: { word: target.word } },
    choiceStep(
      rng,
      pictureOption(target, true),
      wrong.map((w) => pictureOption(w, false)),
    ),
    READ_HINTS,
    {},
  );
}

function listenPicture(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(single(wordsUpTo(stage)));
  const target = pictureTarget(rng, stage, pool, pool);
  const wrong = wrongWords(rng, target, pool, 2);
  return makeVietItem(
    stage,
    tier,
    'listen-picture',
    target.word,
    { key: 'listenPicture' },
    choiceStep(
      rng,
      pictureOption(target, true),
      wrong.map((w) => pictureOption(w, false)),
    ),
    [{ key: 'hintListen' }, { key: 'hintListenName' }],
    { spoken: target.word, needsVoice: true },
  );
}

type Generator = (rng: Rng, stage: number, tier: SkillTier) => VietItem;

function kindsFor(stage: number, tier: SkillTier, voice: boolean): Generator[] {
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
      const kinds: Generator[] = [pictureWord, wordPicture];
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
      const kinds: Generator[] = [pictureWord, wordPicture];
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
  const kinds: Generator[] = [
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

export function vietItemForStage(
  stage: number,
  rng: Rng,
  tier: SkillTier,
  options: { voice: boolean },
): VietItem {
  return pick(rng, kindsFor(stage, tier, options.voice))(rng, stage, tier);
}
