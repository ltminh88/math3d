// Finding a sound among three words, true-or-false about a picture, and ordering the cards
// of a short sentence.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { ORDER_SENTENCES } from './order-sentences';
import { INITIAL_SPOKEN, sameSoundGroup } from './same-sound';
import type { ShortSentence } from './short-sentence';
import { TONE_NAMES, type Tone } from './syllable';
import { choiceStep, pictured, single, wordOption } from './viet-forms';
import { makeVietItem, type VietItem, type VietKind } from './viet-item';
import { headOf, pick, pickMostlyFresh, pickTarget, shuffled, wrongWords } from './viet-pick';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });
const READY = new Map<string, VietWord[]>();

const PLAIN_RHYME = /^[aeiouy]+$/;

export function find(rng: Rng, stage: number, tier: SkillTier, kind: VietKind): VietItem {
  const all = single(wordsUpTo(stage));
  // A word with no first sound is never asked about its first sound, and never stands as a
  // wrong answer there either: the question would name no sound at all.
  const pool =
    kind === 'find-initial' ? all.filter((word) => headOf(word.word)?.initial !== '') : all;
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
      // The right word never is the thing asked about, printed or read aloud: asking for
      // the sound b must not be answered by the word the speaker just read for b, asking
      // for a rhyme not by that rhyme standing alone, asking for a tone not by its name.
      const askedForms =
        kind === 'find-initial'
          ? [asked, INITIAL_SPOKEN[asked] ?? '']
          : kind === 'find-rhyme'
            ? [asked]
            : [TONE_NAMES[asked as Tone]];
      if (askedForms.includes(target.word)) return false;
      const group = kind === 'find-initial' ? sameSoundGroup(asked) : undefined;
      return (
        eligible.filter(
          (other) =>
            other.word !== target.word &&
            featureOf(other) !== asked &&
            !(group?.includes(headOf(other.word)?.initial ?? '') ?? false) &&
            // near the target, checked by hand here because the asked feature differs
            (headOf(other.word)?.initial === headOf(target.word)?.initial ||
              headOf(other.word)?.rhyme === headOf(target.word)?.rhyme),
        ).length >= 2
      );
    });
    READY.set(cacheKey, ready);
  }
  const target = pickMostlyFresh(
    rng,
    ready,
    ready.filter((word) => (WORDS_BY_STAGE[stage] ?? []).includes(word)),
  );
  const asked = featureOf(target);
  const group = kind === 'find-initial' ? sameSoundGroup(asked) : undefined;
  const wrong = shuffled(
    rng,
    eligible.filter(
      (other) =>
        other.word !== target.word &&
        featureOf(other) !== asked &&
        !(group?.includes(headOf(other.word)?.initial ?? '') ?? false) &&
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
  const plan =
    kind === 'find-initial'
      ? 'hintFindInitial'
      : kind === 'find-rhyme'
        ? 'hintFindRhyme'
        : 'hintTone';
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
    [hint('hintRead'), hint(plan)],
    {},
  );
}

export function trueFalse(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(wordsUpTo(stage));
  const fresh = pool.filter((word) => (WORDS_BY_STAGE[stage] ?? []).includes(word));
  const target =
    stage >= 5 && fresh.length && rng() < 0.8
      ? pickTarget(rng, fresh, pool, 1)
      : pickTarget(rng, pool, pool, 1);
  const right = rng() < 0.5;
  const shown = right ? target : (wrongWords(rng, target, pool, 1)[0] as VietWord);
  return makeVietItem(
    stage,
    tier,
    'true-false',
    target.word,
    { key: 'trueFalse' },
    [
      {
        kind: 'verdict',
        prompt: { key: '' },
        statement: { key: 'word', params: { word: shown.word } },
        answer: right,
      },
    ],
    [hint('hintPicture'), hint('hintTrueFalse')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}

export function order(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[] = [],
): VietItem {
  const sentence = pick(rng, table.length ? table : ORDER_SENTENCES);
  const cards = sentence.cards;
  // The cards never stand already in their right order.
  let tiles = shuffled(
    rng,
    cards.map((card, at) => ({ card, at })),
  );
  for (let tries = 0; tries < 100 && tiles.every((tile, at) => tile.at === at); tries++)
    tiles = shuffled(
      rng,
      cards.map((card, at) => ({ card, at })),
    );
  return makeVietItem(
    stage,
    tier,
    'order',
    cards.join(' '),
    { key: 'order' },
    [
      {
        kind: 'order',
        prompt: { key: '' },
        tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile.card } })),
        answer: cards.map((_, at) => tiles.findIndex((tile) => tile.at === at)),
        solved: { key: 'word', params: { word: cards.join(' ') } },
      },
    ],
    [hint('hintPicture'), hint('hintOrder')],
    { pictures: sentence.pictures },
  );
}
