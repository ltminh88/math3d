// The question generators of stages 1–4: each kind of question drawn by seed and tier from the
// word table, like grade-1 maths. Wrong answers stand near the right one and come from the
// table; the speaker never reads the word the child must read.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { isSoundSyllable, joinSyllable, TONES } from './syllable';
import { find, order, trueFalse } from './viet-find-forms';
import {
  build,
  choiceStep,
  fillInitial,
  fixSpelling,
  PICTURE_HINTS,
  pictured,
  READ_HINTS,
  single,
  split,
  wordOption,
} from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, pick, pickTarget, shuffled, wrongWords } from './viet-pick';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

export type { VietItem, VietKind } from './viet-item';

/** Stage 2 picture questions: at least half ask a word with a sound new to the stage. */
function pictureTarget(rng: Rng, stage: number, targets: VietWord[], pool: VietWord[]): VietWord {
  if (stage === 2 && rng() < 0.65) {
    const fresh = targets.filter((word) => (WORDS_BY_STAGE[2] ?? []).includes(word));
    if (fresh.length) return pickTarget(rng, fresh, pool, 2);
  }
  return pickTarget(rng, targets, pool, 2);
}

const pictureOption = (word: VietWord, correct: boolean): ChoiceOption => ({
  id: word.word,
  label: { key: 'picture', params: { picture: word.picture ?? '', word: word.word } },
  correct,
});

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
    { picture: target.picture },
  );
}

function pictureWordTone(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = single(wordsUpTo(Math.min(stage, 3)));
  const target = pictureTarget(rng, stage, pictured(pool), pool);
  const head = headOf(target.word) as NonNullable<ReturnType<typeof headOf>>;
  const tones = shuffled(
    rng,
    TONES.filter((tone) => {
      const joined = joinSyllable(head.initial, head.rhyme, tone);
      return tone !== head.tone && isSoundSyllable(joined) && !isBlockedSyllable(joined);
    }),
  ).slice(0, 2);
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
    PICTURE_HINTS,
    { picture: target.picture },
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
    [{ key: 'hintListen' }, { key: 'hintSound' }],
    { spoken: target.word, needsVoice: true },
  );
}

type Generator = (rng: Rng, stage: number, tier: SkillTier) => VietItem;

function kindsFor(stage: number, tier: SkillTier, voice: boolean): Generator[] {
  if (tier === 1) {
    if (stage === 4) return [wordPicture, trueFalse];
    const kinds = [pictureWord, wordPicture];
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

/** One run of eight: kinds take turns, no word asked twice. */
export function drawVietRun(
  stage: number,
  rng: Rng,
  tier: SkillTier,
  options: { voice: boolean },
): VietItem[] {
  const kinds = shuffled(rng, kindsFor(stage, tier, options.voice));
  const run: VietItem[] = [];
  const asked = new Set<string>();
  let at = 0;
  while (run.length < 8) {
    const generator = kinds[at % kinds.length] as Generator;
    at += 1;
    for (let tries = 0; tries < 40; tries++) {
      const item = generator(rng, stage, tier);
      if (asked.has(item.word)) continue;
      if (run.length && run[run.length - 1]?.kind === item.kind && kinds.length > 1) continue;
      asked.add(item.word);
      run.push(item);
      break;
    }
  }
  return run;
}
