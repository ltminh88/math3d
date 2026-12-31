// The question generators of stages 1–4: each kind of question drawn by seed and tier from the
// word table, like grade-1 maths. Wrong answers stand near the right one and come from the
// table; the speaker never reads the word the child must read.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { isBlockedSyllable } from './blocked-syllables';
import { CONFUSABLE_TONES } from './same-sound';
import { isSoundSyllable, joinSyllable, TONES } from './syllable';
import { choiceStep, pictured, pictureOption, READ_HINTS, single, wordOption } from './viet-forms';
import { nameableAlone } from './viet-hard-pictures';
import { makeVietItem, type VietItem } from './viet-item';
import { kindsFor } from './viet-kinds';
import { headOf, pick, pickTarget, shuffled, wrongWords } from './viet-pick';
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
  const target = pictureTarget(
    rng,
    stage,
    pictured(pool).filter((word) => nameableAlone(word.word)),
    pool,
  );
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
    [{ key: 'hintNamePictureRead' }, { key: 'hintSpell' }],
    { pictures: target.picture ? [target.picture] : [] },
  );
}

function pictureWordTone(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(stage));
  const target = pictureTarget(
    rng,
    stage,
    pictured(pool).filter((word) => nameableAlone(word.word)),
    pool,
  );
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

export function vietItemForStage(
  stage: number,
  rng: Rng,
  tier: SkillTier,
  options: { voice: boolean },
): VietItem {
  return pick(
    rng,
    kindsFor(
      stage,
      tier,
      options.voice,
      { pictureWord, pictureWordTone, wordPicture, listenPicture },
      (earlier, rng2, tier2, voice) => vietItemForStage(earlier, rng2, tier2, { voice }),
    ),
  )(rng, stage, tier);
}
