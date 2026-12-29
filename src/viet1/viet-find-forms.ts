// Finding a sound among three words, true-or-false about a picture, and ordering phrase cards.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { TONE_NAMES, type Tone } from './syllable';
import { choiceStep, PICTURE_HINTS, pictured, single, wordOption } from './viet-forms';
import { makeVietItem, type VietItem, type VietKind } from './viet-item';
import { headOf, pick, pickTarget, shuffled, wrongWords } from './viet-pick';
import { type VietWord, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });
const READY = new Map<string, VietWord[]>();

const PLAIN_RHYME = /^[aeiouy]+$/;
const SAME_SOUND: readonly (readonly string[])[] = [
  ['c', 'k'],
  ['g', 'gh'],
  ['ng', 'ngh'],
  ['gi', 'd', 'r', 'v'],
  ['tr', 'ch'],
  ['s', 'x'],
];

export function find(rng: Rng, stage: number, tier: SkillTier, kind: VietKind): VietItem {
  const pool = single(wordsUpTo(Math.min(stage, 3)));
  const featureOf = (word: VietWord): string => {
    const head = headOf(word.word) as NonNullable<ReturnType<typeof headOf>>;
    return kind === 'find-initial' ? head.initial : kind === 'find-rhyme' ? head.rhyme : head.tone;
  };
  const eligible =
    kind === 'find-tone'
      ? pool.filter((word) => PLAIN_RHYME.test(headOf(word.word)?.rhyme ?? ''))
      : pool;
  const cacheKey = `${stage}|${kind}`;
  let ready = READY.get(cacheKey);
  if (!ready) {
    ready = eligible.filter((target) => {
      const asked = featureOf(target);
      const group = SAME_SOUND.find((sounds) => sounds.includes(asked));
      return (
        eligible.filter(
          (other) =>
            other.word !== target.word &&
            featureOf(other) !== asked &&
            !(kind === 'find-initial' && group?.includes(headOf(other.word)?.initial ?? '')) &&
            // near the target, checked by hand here because the asked feature differs
            (headOf(other.word)?.initial === headOf(target.word)?.initial ||
              headOf(other.word)?.rhyme === headOf(target.word)?.rhyme),
        ).length >= 2
      );
    });
    READY.set(cacheKey, ready);
  }
  const target = pick(rng, ready);
  const asked = featureOf(target);
  const group = SAME_SOUND.find((sounds) => sounds.includes(asked));
  const wrong = shuffled(
    rng,
    eligible.filter(
      (other) =>
        other.word !== target.word &&
        featureOf(other) !== asked &&
        !(kind === 'find-initial' && group?.includes(headOf(other.word)?.initial ?? '')) &&
        (headOf(other.word)?.initial === headOf(target.word)?.initial ||
          headOf(other.word)?.rhyme === headOf(target.word)?.rhyme) &&
        !target.alsoCalled?.includes(other.word) &&
        !other.alsoCalled?.includes(target.word),
    ),
  ).slice(0, 2);
  const story: PromptRef =
    kind === 'find-initial'
      ? { key: 'findInitial', params: { initial: asked } }
      : kind === 'find-rhyme'
        ? { key: 'findRhyme', params: { rhyme: asked } }
        : asked === 'ngang'
          ? { key: 'findNoTone' }
          : { key: 'findTone', params: { tone: TONE_NAMES[asked as Tone] } };
  return makeVietItem(
    stage,
    tier,
    kind,
    target.word,
    story,
    choiceStep(
      rng,
      wordOption(target.word, true),
      wrong.map((w) => wordOption(w.word, false)),
    ),
    [hint('hintRead'), hint(kind === 'find-tone' ? 'hintTone' : 'hintSound')],
    {},
  );
}

export function trueFalse(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(wordsUpTo(stage));
  const target = pickTarget(rng, pool, pool, 1);
  const right = rng() < 0.5;
  const shown = right ? target : (wrongWords(rng, target, pool, 1)[0] as VietWord);
  return makeVietItem(
    stage,
    tier,
    'true-false',
    target.word,
    { key: 'trueFalse', params: { word: shown.word } },
    [
      {
        kind: 'verdict',
        prompt: { key: '' },
        statement: { key: 'word', params: { word: shown.word } },
        answer: right,
      },
    ],
    PICTURE_HINTS,
    { pictures: target.picture ? [target.picture] : [] },
  );
}

export function order(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(wordsUpTo(stage)).filter((word) => word.phrase.split(' ').length >= 3);
  const target = pick(rng, pool);
  const words = target.phrase.split(' ').slice(0, 4);
  const tiles = shuffled(
    rng,
    words.map((word, at) => ({ word, at })),
  );
  return makeVietItem(
    stage,
    tier,
    'order',
    target.word,
    { key: 'order' },
    [
      {
        kind: 'order',
        prompt: { key: '' },
        tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile.word } })),
        answer: words.map((_, at) => tiles.findIndex((tile) => tile.at === at)),
      },
    ],
    PICTURE_HINTS,
    { pictures: target.picture ? [target.picture] : [] },
  );
}
